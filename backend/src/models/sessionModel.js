import crypto from "node:crypto";

import pool from "../config/database.js";

const SESSION_DAYS = 7;

export const SESSION_MAX_AGE =
    SESSION_DAYS * 24 * 60 * 60 * 1000;

function hashSessionToken(token) {
    return crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
}

export async function createSession(userId) {
    const token = crypto
        .randomBytes(32)
        .toString("hex");

    const sessionId = hashSessionToken(token);

    await pool.execute(
        `
      INSERT INTO auth_sessions (
        session_id,
        user_id,
        expires_at
      )
      VALUES (
        ?,
        ?,
        DATE_ADD(
          UTC_TIMESTAMP(),
          INTERVAL 7 DAY
        )
      )
    `,
        [sessionId, userId]
    );

    return token;
}

export async function findActiveSession(token) {
    if (
        typeof token !== "string" ||
        !/^[a-f0-9]{64}$/.test(token)
    ) {
        return null;
    }

    const sessionId = hashSessionToken(token);

    const [rows] = await pool.execute(
        `
      SELECT
        s.session_id,
        s.user_id,
        u.full_name,
        u.email,
        u.role
      FROM auth_sessions s
      INNER JOIN users u
        ON u.id = s.user_id
      WHERE s.session_id = ?
        AND s.revoked_at IS NULL
        AND s.expires_at > UTC_TIMESTAMP()
      LIMIT 1
    `,
        [sessionId]
    );

    return rows[0] || null;
}

export async function revokeSession(token) {
    if (
        typeof token !== "string" ||
        !/^[a-f0-9]{64}$/.test(token)
    ) {
        return false;
    }

    const sessionId = hashSessionToken(token);

    const [result] = await pool.execute(
        `
      UPDATE auth_sessions
      SET revoked_at = UTC_TIMESTAMP()
      WHERE session_id = ?
        AND revoked_at IS NULL
    `,
        [sessionId]
    );

    return result.affectedRows > 0;
}