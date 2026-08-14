const mysql = require("mysql2/promise");
const sqlite3 = require("sqlite3");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

let pool = null;
let useSqlite = false;
let sqliteDb = null;

function initSqliteSync() {
  // On Vercel, only /tmp is writable; use local path in development
  const dbPath = process.env.VERCEL
    ? "/tmp/agriculturesupplychain.sqlite"
    : path.join(__dirname, "..", "agriculturesupplychain.sqlite");
  sqliteDb = new sqlite3.Database(dbPath);

  const schemaPath = path.join(__dirname, "..", "sql", "schema.sql");
  if (fs.existsSync(schemaPath)) {
    const rawSql = fs.readFileSync(schemaPath, "utf8");
    const statements = [
      `CREATE TABLE IF NOT EXISTS farmer (
        farmer_id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        farm_location TEXT,
        contact_number TEXT,
        address TEXT
      )`,
      `CREATE TABLE IF NOT EXISTS crop (
        crop_id INTEGER PRIMARY KEY AUTOINCREMENT,
        crop_name TEXT NOT NULL,
        crop_type TEXT,
        quantity REAL DEFAULT 0,
        quality_grade TEXT,
        farmer_id INTEGER
      )`,
      `CREATE TABLE IF NOT EXISTS buyer (
        buyer_id INTEGER PRIMARY KEY AUTOINCREMENT,
        buyer_name TEXT NOT NULL,
        contact_number TEXT,
        buyer_type TEXT
      )`,
      `CREATE TABLE IF NOT EXISTS logistics (
        logistics_id INTEGER PRIMARY KEY AUTOINCREMENT,
        vehicle_type TEXT,
        transport_cost REAL,
        delivery_time TEXT
      )`,
      `CREATE TABLE IF NOT EXISTS warehouse (
        warehouse_id INTEGER PRIMARY KEY AUTOINCREMENT,
        location TEXT,
        storage_capacity REAL,
        available_space REAL
      )`,
      `CREATE TABLE IF NOT EXISTS users (
        user_id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL,
        reference_id INTEGER NULL,
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,
      `CREATE TABLE IF NOT EXISTS cropwarehouse (
        crop_id INTEGER NOT NULL,
        warehouse_id INTEGER NOT NULL,
        PRIMARY KEY (crop_id, warehouse_id)
      )`,
      `CREATE TABLE IF NOT EXISTS transactiondetails (
        transaction_id INTEGER PRIMARY KEY AUTOINCREMENT,
        price REAL NOT NULL,
        transaction_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        payment_status TEXT DEFAULT 'pending',
        crop_id INTEGER,
        buyer_id INTEGER,
        logistics_id INTEGER
      )`
    ];

    sqliteDb.serialize(() => {
      statements.forEach((stmt) => {
        sqliteDb.run(stmt);
      });
    });
  }
}

function runSqliteQuery(sql, params = []) {
  return new Promise((resolve, reject) => {
    if (!sqliteDb) initSqliteSync();
    const trimmed = sql.trim().toUpperCase();
    if (trimmed.startsWith("SELECT") || trimmed.startsWith("PRAGMA") || trimmed.startsWith("EXPLAIN")) {
      sqliteDb.all(sql, params, (err, rows) => {
        if (err) return reject(err);
        resolve([rows || [], []]);
      });
    } else {
      sqliteDb.run(sql, params, function (err) {
        if (err) return reject(err);
        const result = {
          insertId: this.lastID,
          affectedRows: this.changes,
        };
        resolve([result, []]);
      });
    }
  });
}

// Create MySQL pool attempt
const mysqlPool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "oreo",
  database: process.env.DB_NAME || "agriculturesupplychain",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

mysqlPool
  .getConnection()
  .then((conn) => {
    conn.release();
    console.log("Connected to MySQL database (pool)");
  })
  .catch((err) => {
    console.warn("MySQL connection failed, switching to SQLite fallback:", err.message);
    useSqlite = true;
    initSqliteSync();
  });

const hybridPool = {
  async query(sql, params = []) {
    if (useSqlite) {
      return runSqliteQuery(sql, params);
    }
    try {
      return await mysqlPool.query(sql, params);
    } catch (err) {
      if (err.code === "ECONNREFUSED" || err.code === "PROTOCOL_CONNECTION_LOST") {
        useSqlite = true;
        initSqliteSync();
        return runSqliteQuery(sql, params);
      }
      throw err;
    }
  },
  async getConnection() {
    if (useSqlite) {
      return {
        query: (sql, params) => runSqliteQuery(sql, params),
        beginTransaction: async () => runSqliteQuery("BEGIN TRANSACTION"),
        commit: async () => runSqliteQuery("COMMIT"),
        rollback: async () => runSqliteQuery("ROLLBACK"),
        release: () => {},
      };
    }
    try {
      const conn = await mysqlPool.getConnection();
      return conn;
    } catch (err) {
      useSqlite = true;
      initSqliteSync();
      return {
        query: (sql, params) => runSqliteQuery(sql, params),
        beginTransaction: async () => runSqliteQuery("BEGIN TRANSACTION"),
        commit: async () => runSqliteQuery("COMMIT"),
        rollback: async () => runSqliteQuery("ROLLBACK"),
        release: () => {},
      };
    }
  },
  async end() {
    if (sqliteDb) {
      sqliteDb.close();
    }
    if (mysqlPool && mysqlPool.end) {
      try { await mysqlPool.end(); } catch (e) {}
    }
  }
};

module.exports = hybridPool;