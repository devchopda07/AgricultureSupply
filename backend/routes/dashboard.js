const express = require("express");
const dashboardController = require("../controllers/dashboardController");
const { verifyToken, requireRole } = require("../middleware/authMiddleware");

const router = express.Router();

// GET /api/dashboard/stats (legacy, unprotected, kept for compatibility)
router.get("/stats", dashboardController.getStats);

// GET /api/dashboard/kpis (admin-only, standardized JSON)
router.get("/kpis", verifyToken, requireRole("admin"), dashboardController.getKpis);

// GET /api/dashboard/price-trend?crop_id= (admin-only)
router.get(
  "/price-trend",
  verifyToken,
  requireRole("admin"),
  dashboardController.getPriceTrend
);

module.exports = router;

