import dotenv from "dotenv";
dotenv.config();
import pkg from "pg";
import { Pool } from "pg";

const { Pool } = require("pg");
require("dotenv").config();

const isProduction = process.env.NODE_ENV === "production";

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: isProduction
        ? { rejectUnauthorized: false }  // untuk Supabase, Render, Railway, Neon, dsb
        : false,
});

// Wrapper biar semua query konsisten
async function query(text, params) {
    try {
        const result = await pool.query(text, params);
        return result;
    } catch (err) {
        console.error("❌ Database Query Error:");
        console.error("  Query:", text);
        console.error("  Params:", params);
        console.error("  Error:", err.message);
        throw err;
    }
}

// Test connection waktu server start
(async () => {
    try {
        await pool.query("SELECT NOW()");
        console.log("✅ Database connected successfully");
    } catch (err) {
        console.error("❌ Failed to connect to database");
        console.error(err);
    }
})();

module.exports = { query, pool };
