import pg from "pg";
import dotenv from "dotenv";
dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// ------------------------------
// ADD SCHEDULE
// ------------------------------
export async function addSchedule(userId, text, datetime) {
  const result = await pool.query(
    `INSERT INTO schedules (user_id, text, datetime)
     VALUES ($1, $2, $3)
     RETURNING id`,
    [userId, text, datetime]
  );

  return result.rows[0].id;
}

// ------------------------------
// GET SCHEDULES
// ------------------------------
export async function getSchedules(userId) {
  const result = await pool.query(
    `SELECT id, text, datetime
     FROM schedules
     WHERE user_id = $1
     ORDER BY datetime ASC`,
    [userId]
  );

  return result.rows;
}

// ------------------------------
// DELETE SCHEDULE
// ------------------------------
export async function deleteSchedule(userId, scheduleId) {
  const result = await pool.query(
    `DELETE FROM schedules
     WHERE user_id = $1 AND id = $2`,
    [userId, scheduleId]
  );

  return result.rowCount > 0;
}
