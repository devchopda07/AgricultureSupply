const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");
const { AppError } = require("../utils/errors");

const ALLOWED_ROLES = ["farmer", "buyer", "logistics", "admin"];
const PUBLIC_REGISTRATION_ROLES = ["farmer", "buyer", "logistics"];

exports.registerUser = async (payload) => {
  const { email, password, role } = payload || {};

  if (!email || !password || !role) {
    throw new AppError("Email, password and role are required", 400);
  }

  const normalizedRole = String(role).toLowerCase();

  if (!ALLOWED_ROLES.includes(normalizedRole)) {
    throw new AppError("Invalid role", 400);
  }

  if (!PUBLIC_REGISTRATION_ROLES.includes(normalizedRole)) {
    throw new AppError("Registration for this role is not allowed", 403);
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [existing] = await connection.query(
      "SELECT user_id FROM users WHERE email = ?",
      [email]
    );
    if (existing.length > 0) {
      throw new AppError("Email already registered", 409);
    }

    let referenceId = null;

    if (normalizedRole === "farmer") {
      const { name, contact_number, city_id } = payload;
      if (!name || !city_id) {
        throw new AppError("name and city_id are required for farmer registration", 400);
      }

      const [result] = await connection.query(
        "INSERT INTO farmer (name, contact_number, city_id) VALUES (?, ?, ?)",
        [name, contact_number || null, city_id]
      );
      referenceId = result.insertId;
    } else if (normalizedRole === "buyer") {
      const { buyer_name, contact_number, buyer_type, city_id } = payload;
      if (!buyer_name || !city_id) {
        throw new AppError("buyer_name and city_id are required for buyer registration", 400);
      }

      const [result] = await connection.query(
        "INSERT INTO buyer (buyer_name, contact_number, buyer_type, city_id) VALUES (?, ?, ?, ?)",
        [buyer_name, contact_number || null, buyer_type || null, city_id]
      );
      referenceId = result.insertId;
    } else if (normalizedRole === "logistics") {
      const { vehicle_type, transport_cost, delivery_time, city_id } = payload;
      if (!city_id) {
        throw new AppError("city_id is required for logistics registration", 400);
      }

      const [result] = await connection.query(
        "INSERT INTO logistics (vehicle_type, transport_cost, delivery_time, city_id) VALUES (?, ?, ?, ?)",
        [vehicle_type || null, transport_cost || null, delivery_time || null, city_id]
      );
      referenceId = result.insertId;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const [userResult] = await connection.query(
      "INSERT INTO users (email, password_hash, role, reference_id) VALUES (?, ?, ?, ?)",
      [email, passwordHash, normalizedRole, referenceId]
    );

    const [rows] = await connection.query(
      "SELECT user_id, email, role, reference_id, is_active, created_at FROM users WHERE user_id = ?",
      [userResult.insertId]
    );

    await connection.commit();

    return { user: rows[0] };
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
};

exports.loginUser = async ({ email, password }) => {
  if (!email || !password) {
    throw new AppError("Email and password are required", 400);
  }

  if (!process.env.JWT_SECRET) {
    throw new AppError("JWT_SECRET is not configured", 500);
  }

  const [rows] = await pool.query(
    "SELECT user_id, email, password_hash, role, reference_id, is_active FROM users WHERE email = ?",
    [email]
  );

  if (rows.length === 0) {
    throw new AppError("Invalid email or password", 401);
  }

  const user = rows[0];

  if (user.is_active === false || user.is_active === 0) {
    throw new AppError("Account is inactive", 403);
  }

  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = jwt.sign(
    { user_id: user.user_id, role: user.role },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "1d",
    }
  );

  return { token, user };
};

