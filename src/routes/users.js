import express from "express";
import db from "../db/db.js";  // otomatis pakai db.query

const router = express.Router();

/**
 * Create user
 * Body: { name, phone }
 */
router.post("/", async (req, res) => {
    const { name, phone } = req.body;

    if (!name || !phone) {
        return res.status(400).json({ error: "name dan phone wajib diisi" });
    }

    try {
        const result = await db.query(
            `INSERT INTO users (name, phone) 
             VALUES ($1, $2)
             RETURNING *`,
            [name, phone]
        );

        res.status(201).json({
            message: "User berhasil dibuat",
            data: result.rows[0],
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Gagal membuat user" });
    }
});

/**
 * Get all users
 */
router.get("/", async (req, res) => {
    try {
        const result = await db.query(`SELECT * FROM users ORDER BY id ASC`);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: "Gagal mengambil data users" });
    }
});

/**
 * Get user by phone
 * Example: GET /users/628123456789
 */
router.get("/:phone", async (req, res) => {
    try {
        const result = await db.query(
            `SELECT * FROM users WHERE phone = $1`,
            [req.params.phone]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "User tidak ditemukan" });
        }

        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: "Gagal mengambil user" });
    }
});

/**
 * Update user
 */
router.put("/:id", async (req, res) => {
    const { name, phone } = req.body;

    try {
        const result = await db.query(
            `UPDATE users 
             SET name = COALESCE($1, name),
                 phone = COALESCE($2, phone)
             WHERE id = $3
             RETURNING *`,
            [name, phone, req.params.id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({ error: "User tidak ditemukan" });
        }

        res.json({ message: "User diperbarui", data: result.rows[0] });
    } catch (err) {
        res.status(500).json({ error: "Gagal update user" });
    }
});

/**
 * Delete user
 */
router.delete("/:id", async (req, res) => {
    try {
        const result = await db.query(
            `DELETE FROM users WHERE id = $1`,
            [req.params.id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({ error: "User tidak ditemukan" });
        }

        res.json({ message: "User berhasil dihapus" });
    } catch (err) {
        res.status(500).json({ error: "Gagal menghapus user" });
    }
});

export default router;
