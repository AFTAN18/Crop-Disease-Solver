const express = require("express");
const router = express.Router();
const scanController = require("../controllers/scanController");
const authMiddleware = require("../middlewares/auth");
const upload = require("../middlewares/upload");

// Apply auth middleware to all scan routes
router.use(authMiddleware);

// GET /api/scans — returns all scans for the authenticated user (paginated)
router.get("/", scanController.getUserScans);

// GET /api/scans/:id — returns scan + result + disease details + preventions + treatments as a single nested JSON
router.get("/:id", scanController.getScanById);

// POST /api/scans — accepts multipart form-data with an image file, uploads it, creates a scan record, returns scan_id
router.post("/", upload.single("file"), scanController.uploadScan);

// POST /api/scans/:id/analyze — triggers the CV model inference pipeline
router.post("/:id/analyze", scanController.analyzeScan);

module.exports = router;
