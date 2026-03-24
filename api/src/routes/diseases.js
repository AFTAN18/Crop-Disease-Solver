const express = require("express");
const router = express.Router();
const diseaseController = require("../controllers/diseaseController");
const authMiddleware = require("../middlewares/auth");

// Optionally protect disease catalogue. The prompt says: "GET /api/diseases — returns full disease catalogue".
// auth is usually required if it's protected data
router.use(authMiddleware);

router.get("/", diseaseController.getAllDiseases);

module.exports = router;
