const storageService = require("../services/storageService");
const dbService = require("../services/dbService");
const modelService = require("../services/modelService");

exports.uploadScan = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Image file is required." });
    }

    const userId = req.user.id; // From authMiddleware

    // 1. Upload to Supabase Storage
    const storageResult = await storageService.uploadImage(
      req.file.buffer,
      req.file.originalname,
      req.file.mimetype,
      userId
    );

    // 2. Create scan record with "pending" status
    const scanRecord = await dbService.createScanRecord(
      userId,
      storageResult.path,
      storageResult.publicUrl
    );

    // Return the scan ID so the client can trigger analysis immediately
    res.status(201).json({ id: scanRecord.id });
  } catch (error) {
    next(error);
  }
};

exports.analyzeScan = async (req, res, next) => {
  try {
    const scanId = req.params.id;
    const userId = req.user.id;

    // Check if scan exists and belongs to the user
    // Since we use the service role, we should enforce checking user identity here
    const scanInfo = await dbService.getScanById(scanId);
    if (!scanInfo) {
      return res.status(404).json({ error: "Scan not found." });
    }
    if (scanInfo.user_id !== userId) {
      return res.status(401).json({ error: "Unauthorized access to scan." });
    }
    if (scanInfo.status === "completed") {
      // Return the completed result directly if it was already analyzed
      const fullDetails = await dbService.getFullScanDetails(scanId);
      return res.status(200).json(fullDetails);
    }

    // 1. Download image from Storage
    const imageBuffer = await storageService.downloadImageBuffer(scanInfo.image_path);

    // 2. Call ML model inference endpoint
    // Infer the mimetype and original Name from the stored path
    const extension = scanInfo.image_path.split('.').pop();
    const mimetype = extension ? `image/${extension}` : 'image/jpeg';
    const inferenceResult = await modelService.runInference(imageBuffer, scanInfo.image_path, mimetype);

    // 3. Lookup disease in the database by name
    let disease = await dbService.getDiseaseByName(inferenceResult.disease_name);
    
    // Fallback logic incase disease isn't seeded exactly as named
    if (!disease) {
      console.warn(`[WARNING] Disease "${inferenceResult.disease_name}" not found in database. Using unmapped disease logic.`);
      // We could throw here, but let's gracefully fail or map it to a generic DB record.
      // For a robust system, we would insert a temporary generic disease record. But for standard use cases, throw error.
      // Let's assume we return a basic unknown error if it's strictly not in db.
      return res.status(400).json({ error: `Analysis returned a disease not present in catalogue: ${inferenceResult.disease_name}` });
    }

    // 4. Save result to scan_results table
    const resultObj = await dbService.saveScanResult(scanId, disease.id, inferenceResult.confidence * 100);

    // 5. Update scan status
    await dbService.updateScanStatus(scanId, "completed");

    // 6. Return fully assembled object (scan + disease info + preventions + treatments)
    const fullDetails = await dbService.getFullScanDetails(scanId);
    
    res.status(200).json(fullDetails);
  } catch (error) {
    next(error);
  }
};

exports.getScanById = async (req, res, next) => {
  try {
    const scanId = req.params.id;
    const userId = req.user.id;

    const scan = await dbService.getScanById(scanId);
    if (!scan) return res.status(404).json({ error: "Scan not found." });
    if (scan.user_id !== userId) return res.status(401).json({ error: "Unauthorized access to scan." });
    
    const fullDetails = await dbService.getFullScanDetails(scanId);
    if (!fullDetails) return res.status(404).json({ error: "Details not found." });

    res.status(200).json(fullDetails);
  } catch (error) {
    next(error);
  }
};

exports.getUserScans = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const limit = parseInt(req.query.limit, 10) || 10;
    const offset = parseInt(req.query.offset, 10) || 0;

    const scans = await dbService.getUserScans(userId, limit, offset);
    res.status(200).json(scans);
  } catch (error) {
    next(error);
  }
};
