const express = require("express");
const pool = require("../config/db");

const router = express.Router();

// GET /api/crops - include farmer name via JOIN
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.*, f.name AS farmer_name FROM crop c LEFT JOIN farmer f ON c.farmer_id = f.farmer_id ORDER BY c.crop_name ASC, c.crop_id ASC`
    );
    res.json(rows);
  } catch (err) {
    console.error("Crops fetch error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// POST /api/crops
router.post("/", async (req, res) => {
  try {
    const { crop_name, crop_type, quantity, quality_grade, farmer_id } = req.body;

    const [result] = await pool.query(
      `INSERT INTO crop (crop_name, crop_type, quantity, quality_grade, farmer_id) VALUES (?, ?, ?, ?, ?)`,
      [crop_name, crop_type, quantity, quality_grade, farmer_id]
    );

    res.status(201).json({ crop_id: result.insertId, message: "Crop added" });
  } catch (err) {
    console.error("Crop insert error:", err);

    if (err.errno === 1452 || err.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({ error: "Invalid farmer selected" });
    }

    res.status(500).json({ error: "Database error" });
  }
});

// DELETE /api/crops/:id
router.delete("/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const [result] = await pool.query("DELETE FROM crop WHERE crop_id = ?", [id]);

    if (result.affectedRows === 0) return res.status(404).json({ error: "Crop not found" });

    res.json({ message: "Crop deleted" });
  } catch (err) {
    console.error("Crop delete error:", err);
    if (err.errno === 1451) return res.status(400).json({ error: "Cannot delete crop — it is referenced by transactions or warehouses" });
    res.status(500).json({ error: "Database error" });
  }
});

module.exports = router;
