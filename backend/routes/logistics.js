const express = require("express");
const pool = require("../config/db");

const router = express.Router();

// GET /api/logistics
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM logistics ORDER BY logistics_id DESC");
    res.json(rows);
  } catch (err) {
    console.error("Logistics fetch error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// POST /api/logistics
router.post("/", async (req, res) => {
  try {
    const { vehicle_type, transport_cost, delivery_time } = req.body;
    const [result] = await pool.query(
      `INSERT INTO logistics (vehicle_type, transport_cost, delivery_time) VALUES (?, ?, ?)`,
      [vehicle_type, transport_cost, delivery_time]
    );
    res.status(201).json({ logistics_id: result.insertId, message: "Logistics entry added" });
  } catch (err) {
    console.error("Logistics insert error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

module.exports = router;
