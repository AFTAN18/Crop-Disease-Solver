const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  // Multer errors
  if (err.name === "MulterError") {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ error: "File size exceeds the 10MB limit." });
    }
    return res.status(400).json({ error: err.message });
  }

  // File filter errors
  if (err.message && err.message.includes("Invalid file type")) {
    return res.status(400).json({ error: err.message });
  }

  // Generic fast fallback
  res.status(err.status || 500).json({
    error: err.message || "Internal Server Error",
  });
};

module.exports = errorHandler;
