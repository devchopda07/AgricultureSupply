const locationService = require("../services/locationService");
const { AppError } = require("../utils/errors");

exports.getCountries = async (req, res, next) => {
  try {
    const countries = await locationService.getCountries();
    return res.json({ success: true, data: countries });
  } catch (err) {
    return next(err);
  }
};

exports.getStatesByCountry = async (req, res, next) => {
  try {
    const countryId = req.params.countryId;
    if (!countryId) {
      throw new AppError("countryId is required", 400);
    }

    const states = await locationService.getStatesByCountry(countryId);
    return res.json({ success: true, data: states });
  } catch (err) {
    return next(err);
  }
};

exports.getCitiesByState = async (req, res, next) => {
  try {
    const stateId = req.params.stateId;
    if (!stateId) {
      throw new AppError("stateId is required", 400);
    }

    const cities = await locationService.getCitiesByState(stateId);
    return res.json({ success: true, data: cities });
  } catch (err) {
    return next(err);
  }
};

