const express = require("express");
const pool = require("../config/db");

const router = express.Router();

// GET /api/warehouses
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM warehouse ORDER BY warehouse_id DESC");
    res.json(rows);
  } catch (err) {
    console.error("Warehouse fetch error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// POST /api/warehouses
router.post("/", async (req, res) => {
  try {
    const { location, storage_capacity, available_space } = req.body;
    const [result] = await pool.query(
      `INSERT INTO warehouse (location, storage_capacity, available_space) VALUES (?, ?, ?)`,
      [location, storage_capacity, available_space]
    );
    res.status(201).json({ warehouse_id: result.insertId, message: "Warehouse added" });
  } catch (err) {
    console.error("Warehouse insert error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

module.exports = router;
