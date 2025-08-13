const express = require("express");
const router = express.Router();
const adminController = require("../controllers/metricsController");
const isAdmin = require("../middleware/authMiddleware");

router.get("/metrics", isAdmin, adminController.getMetrics);

module.exports = router;
