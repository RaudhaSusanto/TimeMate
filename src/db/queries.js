import pkg from "pg";
const { Pool } = pkg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function addSchedule(userId, text, datetime) {
  const res = await pool.query(
    `INSERT INTO schedules (user_id, text, schedule_time)
     VALUES ($1, $2, $3) RETURNING *`,
    [userId, text, datetime]
  );
  return res.rows[0];
}

export async function getSchedules(userId) {
  const res = await pool.query(
    `SELECT * FROM schedules
     WHERE user_id = $1
     ORDER BY schedule_time ASC`,
    [userId]
  );
  return res.rows;
}

export async function deleteSchedule(id, userId) {
  await pool.query(
    `DELETE FROM schedules WHERE id = $1 AND user_id = $2`,
    [id, userId]
  );
  return true;
}

export async function getDueSchedules(now) {
  const res = await pool.query(
    `SELECT * FROM schedules
     WHERE schedule_time <= $1 AND notified = false`,
    [now]
  );
  return res.rows;
}

export async function markNotified(id) {
  await pool.query(
    `UPDATE schedules SET notified = true WHERE id = $1`,
    [id]
  );
  return true;
}
