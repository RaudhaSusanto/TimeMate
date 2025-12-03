// src/db/index.js
import dotenv from "dotenv";
dotenv.config();
import pkg from "pg";

const { Pool } = pkg;

// Debug environment variables
console.log("📌 DB Environment Variables:");
console.log("PGHOST:", process.env.PGHOST);
console.log("PGPORT:", process.env.PGPORT);
console.log("PGUSER:", process.env.PGUSER);
console.log("PGPASSWORD:", process.env.PGPASSWORD ? "******" : undefined);
console.log("PGDATABASE:", process.env.PGDATABASE);

// Pool untuk koneksi PostgreSQL
const pool = new Pool({
  host: process.env.PGHOST,
  port: Number(process.env.PGPORT),
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  database: process.env.PGDATABASE,
  max: 10, // max connections
  idleTimeoutMillis: 30000,
});

/**
 * Query helper agar mudah dipakai
 */
const db = {
  query: (text, params) => pool.query(text, params),

  // Optional: dapatkan client manual
  getClient: async () => {
    const client = await pool.connect();
    return client;
  },
};

// Test initial connection
(async () => {
  try {
    const res = await pool.query("SELECT NOW()");
    console.log("📦 PostgreSQL terhubung! Waktu server:", res.rows[0].now);
  } catch (err) {
    console.error("❌ Gagal konek database:", err.message || err);
  }
})();

export default db;
