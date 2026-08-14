const pool = require("../config/db");

exports.getKpis = async () => {
  const query = `
    SELECT
      (SELECT COUNT(*) FROM farmer) AS totalFarmers,
      (SELECT COUNT(*) FROM crop) AS totalCrops,
      (SELECT COUNT(*) FROM transactiondetails) AS totalTransactions,
      (SELECT IFNULL(ROUND(AVG(price), 2), 0) FROM transactiondetails) AS averagePrice,
      (SELECT IFNULL(ROUND(MAX(price), 2), 0) FROM transactiondetails) AS highestPrice,
      (SELECT IFNULL(ROUND(MIN(price), 2), 0) FROM transactiondetails) AS lowestPrice,
      (SELECT IFNULL(ROUND(SUM(price), 2), 0) FROM transactiondetails) AS totalRevenue
  `;

  const [rows] = await pool.query(query);
  return rows[0] || {
    totalFarmers: 0,
    totalCrops: 0,
    totalTransactions: 0,
    averagePrice: 0,
    highestPrice: 0,
    lowestPrice: 0,
    totalRevenue: 0,
  };
};

exports.getPriceTrend = async (cropId) => {
  const [rows] = await pool.query(
    `SELECT t.transaction_date, t.price
     FROM transactiondetails t
     JOIN crop c ON t.crop_id = c.crop_id
     WHERE c.crop_id = ?
     ORDER BY t.transaction_date ASC`,
    [cropId]
  );

  return rows.map((row) => ({
    transaction_date: row.transaction_date,
    price: Number(row.price),
  }));
};

