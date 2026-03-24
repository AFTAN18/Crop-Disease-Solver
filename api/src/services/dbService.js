const supabase = require("../config/supabase");

class DbService {
  async createScanRecord(userId, imagePath, imageUrl) {
    const { data, error } = await supabase
      .from("scans")
      .insert([
        {
          user_id: userId,
          image_path: imagePath,
          image_url: imageUrl,
          status: "pending",
        },
      ])
      .select()
      .single();

    if (error) throw new Error(`DB createScanRecord error: ${error.message}`);
    return data;
  }

  async getScanById(scanId) {
    const { data, error } = await supabase
      .from("scans")
      .select("*")
      .eq("id", scanId)
      .single();

    if (error) {
      if (error.code === "PGRST116") return null; // Not found
      throw new Error(`DB getScanById error: ${error.message}`);
    }
    return data;
  }

  async updateScanStatus(scanId, status) {
    const { data, error } = await supabase
      .from("scans")
      .update({ status })
      .eq("id", scanId)
      .select()
      .single();

    if (error) throw new Error(`DB updateScanStatus error: ${error.message}`);
    return data;
  }

  async getDiseaseByName(name) {
    const { data, error } = await supabase
      .from("diseases")
      .select("*")
      .eq("name", name)
      .single();

    if (error) {
      if (error.code === "PGRST116") return null; // Not found
      throw new Error(`DB getDiseaseByName error: ${error.message}`);
    }
    return data;
  }

  async saveScanResult(scanId, diseaseId, confidence) {
    const { data, error } = await supabase
      .from("scan_results")
      .insert([
        {
          scan_id: scanId,
          disease_id: diseaseId,
          confidence,
        },
      ])
      .select()
      .single();

    if (error) throw new Error(`DB saveScanResult error: ${error.message}`);
    return data;
  }

  async getFullScanDetails(scanId) {
    // We do a joined query
    // Query structure: fetch scan, join scan_results, join diseases, join preventions, join treatment_steps
    const { data: scan, error: scanErr } = await supabase
      .from("scans")
      .select("*")
      .eq("id", scanId)
      .single();

    if (scanErr) {
      if (scanErr.code === "PGRST116") return null;
      throw new Error(`Error fetching scan: ${scanErr.message}`);
    }

    if (scan.status !== "completed") {
      return { scan }; // return just scan if not completed
    }

    // Get the result and disease
    const { data: result, error: resultErr } = await supabase
      .from("scan_results")
      .select("*, disease:diseases(*)")
      .eq("scan_id", scanId)
      .single();

    if (resultErr) {
      if (resultErr.code === "PGRST116") {
        // Somehow no result for a completed scan
        return { scan };
      }
      throw new Error(`Error fetching scan result: ${resultErr.message}`);
    }

    // Get preventions
    const { data: preventions, error: prevErr } = await supabase
      .from("preventions")
      .select("*")
      .eq("disease_id", result.disease_id);

    if (prevErr) throw new Error(`Error fetching preventions: ${prevErr.message}`);

    // Get treatment steps
    const { data: treatments, error: treatErr } = await supabase
      .from("treatment_steps")
      .select("*")
      .eq("disease_id", result.disease_id)
      .order("step", { ascending: true });

    if (treatErr) throw new Error(`Error fetching treatments: ${treatErr.message}`);

    return {
      ...scan,
      disease_name: result.disease.name,
      severity: result.disease.severity,
      confidence: result.confidence,
      description: result.disease.description,
      crop_type: result.disease.crop_type,
      preventions: preventions || [],
      treatment_steps: treatments || [],
    };
  }

  async getUserScans(userId, limit = 10, offset = 0) {
    // Joined query with just brief info for the dashboard
    // We only care about completed or pending status
    const { data, error } = await supabase
      .from("scans")
      .select(`
        id, image_url, status, created_at,
        scan_results ( confidence, diseases(name, severity, crop_type) )
      `)
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw new Error(`DB getUserScans error: ${error.message}`);

    // Map the response to the frontend format
    return data.map((scan) => {
      const isCompleted = scan.status === "completed" && scan.scan_results?.length > 0;
      const res = isCompleted ? scan.scan_results[0] : null;
      return {
        id: scan.id,
        image_url: scan.image_url,
        status: scan.status,
        created_at: scan.created_at,
        disease_name: res?.diseases?.name || "Pending Analysis",
        severity: res?.diseases?.severity || "low",
        confidence: res?.confidence || 0,
        crop_type: res?.diseases?.crop_type || "Unknown",
      };
    });
  }

  async getAllDiseases() {
    const { data, error } = await supabase
      .from("diseases")
      .select("*")
      .order("name", { ascending: true });

    if (error) throw new Error(`DB getAllDiseases error: ${error.message}`);
    return data;
  }
}

module.exports = new DbService();
