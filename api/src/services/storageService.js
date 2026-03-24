const supabase = require("../config/supabase");
const { v4: uuidv4 } = require("uuid"); // Optional, but helps generate unique file names
const path = require("path");

class StorageService {
  /**
   * Upload an image buffer to Supabase Storage
   * @param {Buffer} buffer - Image file buffer
   * @param {string} originalName - Original filename
   * @param {string} mimetype - File mime type
   * @param {string} userId - Auth user ID for organization
   * @returns {Promise<Object>} Object containing the path and public URL
   */
  async uploadImage(buffer, originalName, mimetype, userId) {
    // Generate a unique file name
    const ext = path.extname(originalName) || "";
    // Fallback if no extension (like .jpeg)
    const secureExt = mimetype === "image/webp" ? ".webp" : mimetype === "image/png" ? ".png" : mimetype === "image/jpeg" ? ".jpg" : ext;
    
    // Using a UUID for safety, though time-based is also fine
    const filename = `${userId}/${Date.now()}-${Math.random().toString(36).substring(7)}${secureExt}`;

    const { data, error } = await supabase.storage
      .from("crop-images")
      .upload(filename, buffer, {
        contentType: mimetype,
        upsert: false,
      });

    if (error) {
      throw new Error(`Storage upload error: ${error.message}`);
    }

    // Get the public URL for frontend display
    const { data: publicUrlData } = supabase.storage
      .from("crop-images")
      .getPublicUrl(filename);

    return {
      path: data.path,
      publicUrl: publicUrlData.publicUrl,
    };
  }

  /**
   * Download image as arrayBuffer from Supabase Storage
   * @param {string} filePath - Path in the storage bucket
   * @returns {Promise<Buffer>}
   */
  async downloadImageBuffer(filePath) {
    const { data, error } = await supabase.storage
      .from("crop-images")
      .download(filePath);

    if (error) {
      throw new Error(`Storage download error: ${error.message}`);
    }

    // Convert Blob to Buffer
    const arrayBuffer = await data.arrayBuffer();
    return Buffer.from(arrayBuffer);
  }
}

module.exports = new StorageService();
