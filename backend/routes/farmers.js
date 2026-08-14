const express = require("express");
const pool = require("../config/db");

const router = express.Router();

// GET /api/farmers
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM farmer ORDER BY farmer_id DESC");
    res.json(rows);
  } catch (err) {
    console.error("Farmer fetch error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// POST /api/farmers
router.post("/", async (req, res) => {
  try {
    const { name, farm_location, contact_number, address } = req.body;

    const [result] = await pool.query(
      `INSERT INTO farmer (name, farm_location, contact_number, address) VALUES (?, ?, ?, ?)`,
      [name, farm_location, contact_number, address]
    );

    res.status(201).json({ farmer_id: result.insertId, message: "Farmer added" });
  } catch (err) {
    console.error("Farmer insert error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// DELETE /api/farmers/:id
router.delete("/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const [result] = await pool.query("DELETE FROM farmer WHERE farmer_id = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Farmer not found" });
    }

    res.json({ message: "Farmer deleted" });
  } catch (err) {
    console.error("Farmer delete error:", err);

    // MySQL foreign key error code for referenced row is 1451; mysql2 reports errno
    if (err.errno === 1451 || err.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(400).json({ error: "Cannot delete farmer — crops are linked to this farmer" });
    }

    res.status(500).json({ error: "Database error" });
  }
});

module.exports = router;
