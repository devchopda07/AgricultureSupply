const express = require("express");
const locationController = require("../controllers/locationController");

const router = express.Router();

// GET /api/locations/countries
router.get("/countries", locationController.getCountries);

// GET /api/locations/states/:countryId
router.get("/states/:countryId", locationController.getStatesByCountry);

// GET /api/locations/cities/:stateId
router.get("/cities/:stateId", locationController.getCitiesByState);

module.exports = router;

