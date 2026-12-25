import pool from "../config/database.js";

export async function getUserNotifications(userId) {
    const [rows] = await pool.execute(
        `
        SELECT
            id,
            type,
            title,
            body,
            link,
            read_at,
            created_at
        FROM notifications
        WHERE user_id = ?
        ORDER BY created_at DESC, id DESC
        `,
        [userId]
    );

    return rows;
}

export async function markNotificationRead(userId, notificationId) {
    const [result] = await pool.execute(
        `
        UPDATE notifications
        SET read_at = UTC_TIMESTAMP()
        WHERE id = ? AND user_id = ? AND read_at IS NULL
        `,
        [notificationId, userId]
    );

    return result.affectedRows > 0;
}

export async function markAllNotificationsRead(userId) {
    const [result] = await pool.execute(
        `
        UPDATE notifications
        SET read_at = UTC_TIMESTAMP()
        WHERE user_id = ? AND read_at IS NULL
        `,
        [userId]
    );

    return result.affectedRows;
}
