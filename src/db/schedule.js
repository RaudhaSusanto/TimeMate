import pool from "./index.js";

// Tambahan fungsi untuk reminder
export async function getSchedulesForReminder(start, end, type) {
  const column = type === "30min" ? "reminded_30min" :
                 type === "10min" ? "reminded_10min" :
                 "reminded_on_time";

  const res = await pool.query(
    `SELECT * FROM schedules WHERE datetime BETWEEN $1 AND $2 AND ${column} = false`,
    [start.toISOString(), end.toISOString()]
  );
  return res.rows;
}

export async function markNotified(id, type) {
  const column = type === "30min" ? "reminded_30min" :
                 type === "10min" ? "reminded_10min" :
                 "reminded_on_time";
  await pool.query(`UPDATE schedules SET ${column} = true WHERE id = $1`, [id]);
}

// Fungsi CRUD biasa
export async function addSchedule(userId, text, datetime) {
  const res = await pool.query(
    `INSERT INTO schedules (user_id, text, datetime) VALUES ($1, $2, $3) RETURNING id`,
    [userId, text, datetime]
  );
  return res.rows[0].id;
}

export async function getSchedules(userId) {
  const res = await pool.query(
    `SELECT id, text, datetime FROM schedules WHERE user_id = $1 ORDER BY datetime ASC`,
    [userId]
  );
  return res.rows;
}

export async function deleteSchedule(userId, scheduleId) {
  const res = await pool.query(
    `DELETE FROM schedules WHERE user_id=$1 AND id=$2`,
    [userId, scheduleId]
  );
  return res.rowCount > 0;
}

// USER_ID DARI WHATSAPP ID
export async function getUserIdFromWA(waId) {
    const res = await db.query(
        "SELECT user_id FROM whatsapp_users WHERE wa_id = $1",
        [waId]
    );
    if (res.row.length === 0) return null;
    return res.rows[0].user_id;
}