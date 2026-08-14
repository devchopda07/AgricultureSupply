const express = require("express");
const pool = require("../config/db");

const router = express.Router();

function formatMySQLDate(value) {
  if (!value) return null;

  const input = String(value).trim();
  if (!input) return null;

  // Accept ISO dates like 2026-04-08 or 2026-04-08T12:00 or 2026-04-08 12:00:00
  const parsed = new Date(input);
  if (!Number.isNaN(parsed.getTime())) {
    const year = parsed.getFullYear();
    const month = String(parsed.getMonth() + 1).padStart(2, "0");
    const day = String(parsed.getDate()).padStart(2, "0");
    const hours = String(parsed.getHours()).padStart(2, "0");
    const minutes = String(parsed.getMinutes()).padStart(2, "0");
    const seconds = String(parsed.getSeconds()).padStart(2, "0");
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }

  const ddmmyyyy = input.match(/^(\d{2})[-\/](\d{2})[-\/](\d{4})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?$/);
  if (ddmmyyyy) {
    const [, day, month, year, hour = "00", minute = "00", second = "00"] = ddmmyyyy;
    return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
  }

  throw new Error("Invalid transaction_date format");
}

// GET /api/transactions - join crop, buyer, logistics
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT t.transaction_id, t.price, t.transaction_date, t.payment_status,
              c.crop_id, c.crop_name, b.buyer_id, b.buyer_name, l.logistics_id, l.vehicle_type
       FROM transactiondetails t
       LEFT JOIN crop c ON t.crop_id = c.crop_id
       LEFT JOIN buyer b ON t.buyer_id = b.buyer_id
       LEFT JOIN logistics l ON t.logistics_id = l.logistics_id
       ORDER BY t.transaction_date DESC`
    );

    res.json(rows);
  } catch (err) {
    console.error("Transactions fetch error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// POST /api/transactions
router.post("/", async (req, res) => {
  try {
    const { price, transaction_date, payment_status, crop_id, buyer_id, logistics_id } = req.body;

    const formattedTransactionDate = transaction_date
      ? formatMySQLDate(transaction_date)
      : new Date().toISOString().slice(0, 19).replace("T", " ");

    const [result] = await pool.query(
      `INSERT INTO transactiondetails (price, transaction_date, payment_status, crop_id, buyer_id, logistics_id) VALUES (?, ?, ?, ?, ?, ?)`,
      [price, formattedTransactionDate, payment_status, crop_id, buyer_id, logistics_id]
    );

    // Return inserted id
    res.status(201).json({ transaction_id: result.insertId, message: "Transaction recorded" });
  } catch (err) {
    console.error("Transaction insert error:", err);

    if (err.message === "Invalid transaction_date format") {
      return res.status(400).json({ error: "Invalid transaction date. Use YYYY-MM-DD or DD-MM-YYYY." });
    }

    if (err.errno === 1452) {
      return res.status(400).json({ error: "Invalid reference: check crop/buyer/logistics selection" });
    }

    res.status(500).json({ error: "Database error" });
  }
});

module.exports = router;
