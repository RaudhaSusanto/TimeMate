// src/db/init.js
import db from "./index.js";

async function initDB() {
  try {
    console.log("🚀 Membuat tabel database...");

    // USERS TABLE
    await db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);

    // SCHEDULES TABLE
    await db.query(`
      CREATE TABLE IF NOT EXISTS schedules (
        id SERIAL PRIMARY KEY,
        user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
        datetime TIMESTAMPTZ NOT NULL,
        description TEXT NOT NULL,
        reminded_30min BOOLEAN DEFAULT FALSE,
        reminded_10min BOOLEAN DEFAULT FALSE,
        reminded_on_time BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);

    console.log("✅ Semua tabel berhasil dibuat!");
    process.exit(0);
  } catch (err) {
    console.error("❌ Error membuat tabel:", err);
    process.exit(1);
  }
}

initDB();
