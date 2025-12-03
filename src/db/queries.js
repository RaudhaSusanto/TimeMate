import db from "./db.js";

// ============ USER QUERIES ============ //

export const createUser = async (name, phone) => {
    const result = await db.query(
        `INSERT INTO users (name, phone)
         VALUES ($1, $2)
         RETURNING *`,
        [name, phone]
    );
    return result.rows[0];
};

export const getUserByPhone = async (phone) => {
    const result = await db.query(
        `SELECT * FROM users WHERE phone = $1`,
        [phone]
    );
    return result.rows[0] || null;
};

export const getUserById = async (id) => {
    const result = await db.query(
        `SELECT * FROM users WHERE id = $1`,
        [id]
    );
    return result.rows[0] || null;
};


// ============ SCHEDULE QUERIES ============ //

export const createSchedule = async (userId, title, startTime, endTime) => {
    const result = await db.query(
        `INSERT INTO schedules (user_id, title, start_time, end_time)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [userId, title, startTime, endTime]
    );
    return result.rows[0];
};

export const getSchedulesByUser = async (userId) => {
    const result = await db.query(
        `SELECT * FROM schedules
         WHERE user_id = $1
         ORDER BY start_time ASC`,
        [userId]
    );
    return result.rows;
};

export const getSchedulesByDate = async (userId, date) => {
    const result = await db.query(
        `SELECT * FROM schedules
         WHERE user_id = $1
           AND DATE(start_time) = $2
         ORDER BY start_time ASC`,
        [userId, date]
    );
    return result.rows;
};

export const deleteSchedule = async (scheduleId) => {
    const result = await db.query(
        `DELETE FROM schedules 
         WHERE id = $1 RETURNING *`,
        [scheduleId]
    );
    return result.rows[0] || null;
};


// ============ CHECK CONFLICTS ============ //

export const checkScheduleConflict = async (userId, startTime, endTime) => {
    const result = await db.query(
        `SELECT *
         FROM schedules
         WHERE user_id = $1
           AND (
                (start_time, end_time) OVERLAPS ($2, $3)
           )`,
        [userId, startTime, endTime]
    );
    return result.rows.length > 0 ? result.rows : [];
};


// ============ FREE SLOT SEARCH ============ //

export const getFreeSlots = async (userId, date) => {
    // ambil semua jadwal hari itu
    const schedules = await getSchedulesByDate(userId, date);

    const openings = [];
    const dayStart = new Date(`${date} 00:00`);
    const dayEnd = new Date(`${date} 23:59`);

    let pointer = dayStart;

    for (const sched of schedules) {
        const start = new Date(sched.start_time);

        if (pointer < start) {
            openings.push({
                start: new Date(pointer),
                end: new Date(start),
            });
        }

        pointer = new Date(Math.max(pointer, new Date(sched.end_time)));
    }

    // sisa waktu setelah jadwal terakhir
    if (pointer < dayEnd) {
        openings.push({
            start: pointer,
            end: dayEnd,
        });
    }

    return openings;
};


// ============ UPCOMING SCHEDULES (FOR REMINDER) ============ //

export const getSchedulesWithinMinutes = async (minutes) => {
    const result = await db.query(
        `SELECT s.*, u.phone
         FROM schedules s
         JOIN users u ON s.user_id = u.id
         WHERE s.start_time BETWEEN NOW() AND NOW() + ($1 || ' minutes')::interval`,
        [minutes]
    );
    return result.rows;
};
