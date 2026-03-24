const supabase = require("../config/supabase");

// Simple in-memory cache for fast lookup (TTL can be implemented if needed)
const diseaseCache = new Map();

class EnrichmentService {
  /**
   * Enriches raw ML predictions with actionable DB insights,
   * sorts them perfectly for the UI, and handles edge cases.
   * 
   * @param {string} diseaseName 
   * @param {number} confidence 
   * @returns {Promise<Object>} Formatted response
   */
  async enrichPrediction(diseaseName, confidence) {
    // Edge Case: Low Confidence => suggest retaking the image
    if (confidence < 0.6) {
      return {
        disease: {
          name: "Uncertain / Unrecognized",
          severity: "low",
          description: "The AI was not confident enough to diagnose this image. Please ensure the leaf is clearly visible, well-lit, and in focus.",
        },
        confidence,
        preventions: [],
        treatments: [],
        action: "Retake Image"
      };
    }

    try {
      // 1. Check Cache first
      let diseaseData;
      if (diseaseCache.has(diseaseName)) {
        diseaseData = diseaseCache.get(diseaseName);
      } else {
        // Query database, sanitized by Supabase driver
        const { data, error } = await supabase
          .from("diseases")
          .select(`
            id, name, severity, description, crop_type, thumbnail_url,
            preventions (id, type, title, description, priority_order),
            treatments (id, step_order, title, description, product_name)
          `)
          .ilike("name", diseaseName) // Case insensitive structured lookup
          .single();

        if (error || !data) {
          // If not found in our catalogue
          return {
            disease: {
              name: "Unknown Disease",
              severity: "low",
              description: `The AI detected pattern similarities to '${diseaseName}', but it is not currently available in our treatment catalogue.`,
            },
            confidence,
            preventions: [],
            treatments: []
          };
        }

        diseaseData = data;
        // Store in cache for blazing fast frequent lookups
        diseaseCache.set(diseaseName, diseaseData);
      }

      // 2. Sort Arrays
      // Sort preventions strictly by priority_order
      const sortedPreventions = [...(diseaseData.preventions || [])].sort(
        (a, b) => (a.priority_order || 0) - (b.priority_order || 0)
      );

      // Sort treatments by step_order for exact linear execution
      const sortedTreatments = [...(diseaseData.treatments || [])].sort(
        (a, b) => (a.step_order || 0) - (b.step_order || 0)
      );

      // 3. Construct perfectly structured output exactly tuned for UI rendering
      return {
        disease: {
          id: diseaseData.id,
          name: diseaseData.name,
          severity: diseaseData.severity,
          description: diseaseData.description,
          crop_type: diseaseData.crop_type,
          thumbnail_url: diseaseData.thumbnail_url
        },
        confidence,
        preventions: sortedPreventions.map(p => ({
          type: p.type,
          title: p.title,
          description: p.description
        })),
        treatments: sortedTreatments.map(t => ({
          step: t.step_order,
          title: t.title,
          description: t.description,
          product_name: t.product_name
        }))
      };

    } catch (err) {
      console.error("[EnrichmentService] Error mapping database insights: ", err);
      throw new Error("Failed to enrich prediction data.");
    }
  }

  /**
   * Helper utility to flush cache if DB updates occur
   */
  clearCache() {
    diseaseCache.clear();
  }
}

module.exports = new EnrichmentService();
