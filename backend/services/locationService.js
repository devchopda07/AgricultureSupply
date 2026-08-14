const pool = require("../config/db");

exports.getCountries = async () => {
  const [rows] = await pool.query(
    "SELECT * FROM countries ORDER BY country_id ASC"
  );
  return rows;
};

exports.getStatesByCountry = async (countryId) => {
  const [rows] = await pool.query(
    "SELECT * FROM states WHERE country_id = ? ORDER BY state_id ASC",
    [countryId]
  );
  return rows;
};

exports.getCitiesByState = async (stateId) => {
  const [rows] = await pool.query(
    "SELECT * FROM cities WHERE state_id = ? ORDER BY city_id ASC",
    [stateId]
  );
  return rows;
};

