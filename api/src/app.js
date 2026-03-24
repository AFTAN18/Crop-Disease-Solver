const express = require("express");
const cors = require("cors");
require("dotenv").config();

const errorHandler = require("./middlewares/errorHandler");
const healthRoutes = require("./routes/health");
const scanRoutes = require("./routes/scans");
const diseaseRoutes = require("./routes/diseases");

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/health", healthRoutes);
app.use("/api/scans", scanRoutes);
app.use("/api/diseases", diseaseRoutes);

// 404 handler
app.use((req, res) => res.status(404).json({ error: "Endpoint not found" }));

// Global error handler
app.use(errorHandler);

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`Backend server listening on port ${PORT}`);
});

module.exports = app;
