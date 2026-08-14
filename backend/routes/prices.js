const express = require("express");
const pool = require("../config/db");

const router = express.Router();

// GET /api/prices?commodity=CropName
router.get("/", async (req, res) => {
  const commodity = req.query.commodity;

  if (!commodity) return res.status(400).json({ error: "commodity query param required" });

  try {
    const [rows] = await pool.query(
      `SELECT t.transaction_date AS date, t.price
       FROM transactiondetails t
       JOIN crop c ON t.crop_id = c.crop_id
       WHERE c.crop_name = ?
       ORDER BY t.transaction_date ASC`,
      [commodity]
    );

    // Normalize to {date, price}
    const data = rows.map((r) => ({ date: r.date, price: Number(r.price) }));
    res.json(data);
  } catch (err) {
    console.error("Prices fetch error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

module.exports = router;
