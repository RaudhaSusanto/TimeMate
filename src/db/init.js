const pool = require("./db");

async function createTables() {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                whatsapp_number VARCHAR(20) UNIQUE NOT NULL,
                name VARCHAR(100)
            );
        `);

        await pool.query(`
            CREATE TABLE IF NOT EXISTS schedules (
                id SERIAL PRIMARY KEY,
                user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                title TEXT NOT NULL,
                schedule_time TIMESTAMP NOT NULL,
                created_at TIMESTAMP DEFAULT NOW()
            );
        `);

        console.log("Tables created successfully ✔️");
        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
}

createTables();
