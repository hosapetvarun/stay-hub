import "dotenv/config";

import pool from "../config/database.js";

async function main() {
    try {
        console.log("Creating authentication sessions table...");

        await pool.query(`
      CREATE TABLE IF NOT EXISTS auth_sessions (
        session_id CHAR(64) PRIMARY KEY,

        user_id BIGINT UNSIGNED NOT NULL,

        created_at TIMESTAMP NOT NULL
          DEFAULT CURRENT_TIMESTAMP,

        expires_at DATETIME NOT NULL,

        revoked_at DATETIME DEFAULT NULL,

        CONSTRAINT fk_auth_session_user
          FOREIGN KEY (user_id)
          REFERENCES users(id)
          ON DELETE CASCADE,

        INDEX idx_auth_sessions_user (user_id),

        INDEX idx_auth_sessions_expiry (expires_at)
      ) ENGINE=InnoDB
    `);

        console.log(
            "Authentication sessions table created successfully!"
        );

        const [rows] = await pool.query(
            "SHOW COLUMNS FROM auth_sessions"
        );

        console.table(
            rows.map((row) => ({
                Field: row.Field,
                Type: row.Type,
                Null: row.Null
            }))
        );

    } catch (error) {
        console.error(
            "Session table creation failed:",
            error.message
        );

        process.exitCode = 1;

    } finally {
        await pool.end();
    }
}

main();