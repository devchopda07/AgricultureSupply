const express = require("express");
const pool = require("../config/db");

const router = express.Router();

// GET /api/buyers
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM buyer ORDER BY buyer_id DESC");
    res.json(rows);
  } catch (err) {
    console.error("Buyers fetch error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// POST /api/buyers
router.post("/", async (req, res) => {
  try {
    const { buyer_name, contact_number, buyer_type } = req.body;
    const [result] = await pool.query(
      `INSERT INTO buyer (buyer_name, contact_number, buyer_type) VALUES (?, ?, ?)`,
      [buyer_name, contact_number, buyer_type]
    );

    res.status(201).json({ buyer_id: result.insertId, message: "Buyer added" });
  } catch (err) {
    console.error("Buyer insert error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

module.exports = router;
