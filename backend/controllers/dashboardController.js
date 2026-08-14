const dashboardService = require("../services/dashboardService");
const { AppError } = require("../utils/errors");

// Legacy stats endpoint (keeps existing response shape)
exports.getStats = async (req, res, next) => {
  try {
    const kpis = await dashboardService.getKpis();
    // Match original field names expected by existing consumers
    return res.json({
      totalFarmers: kpis.totalFarmers,
      totalCrops: kpis.totalCrops,
      totalTransactions: kpis.totalTransactions,
      avgPrice: kpis.averagePrice,
    });
  } catch (err) {
    return next(err);
  }
};

// New KPIs endpoint with standardized envelope
exports.getKpis = async (req, res, next) => {
  try {
    const kpis = await dashboardService.getKpis();
    return res.json({
      success: true,
      data: {
        totalFarmers: kpis.totalFarmers,
        totalCrops: kpis.totalCrops,
        totalTransactions: kpis.totalTransactions,
        avgPrice: kpis.averagePrice,
        highestPrice: kpis.highestPrice,
        lowestPrice: kpis.lowestPrice,
        totalRevenue: kpis.totalRevenue,
      },
    });
  } catch (err) {
    return next(err);
  }
};

// New price trend endpoint
exports.getPriceTrend = async (req, res, next) => {
  try {
    const cropId = req.query.crop_id;
    if (!cropId) {
      throw new AppError("crop_id query parameter is required", 400);
    }

    const trend = await dashboardService.getPriceTrend(cropId);
    return res.json({ success: true, data: trend });
  } catch (err) {
    return next(err);
  }
};

