import pool from "../config/database.js";

export async function findConversationMember(conversationId, userId) {
    const [rows] = await pool.execute(
        `
        SELECT *
        FROM conversations
        WHERE id = ? AND (guest_id = ? OR host_id = ?)
        LIMIT 1
        `,
        [conversationId, userId, userId]
    );

    return rows[0] || null;
}

export async function getUserConversations(userId) {
    const [rows] = await pool.execute(
        `
        SELECT
            c.id,
            c.property_id,
            c.guest_id,
            c.host_id,
            c.updated_at,
            p.title AS property_title
        FROM conversations c
        JOIN properties p ON p.id = c.property_id
        WHERE c.guest_id = ? OR c.host_id = ?
        ORDER BY c.updated_at DESC
        `,
        [userId, userId]
    );

    return rows;
}

export async function getPropertyHost(propertyId) {
    const [rows] = await pool.execute(
        `
        SELECT id, host_id
        FROM properties
        WHERE id = ? AND status = 'published'
        LIMIT 1
        `,
        [propertyId]
    );

    return rows[0] || null;
}

export async function createConversation(propertyId, guestId, hostId) {
    await pool.execute(
        `
        INSERT IGNORE INTO conversations (
            property_id,
            guest_id,
            host_id
        )
        VALUES (?, ?, ?)
        `,
        [propertyId, guestId, hostId]
    );

    const [rows] = await pool.execute(
        `
        SELECT *
        FROM conversations
        WHERE property_id = ? AND guest_id = ?
        LIMIT 1
        `,
        [propertyId, guestId]
    );

    return rows[0];
}

export async function getConversationMessages(conversationId) {
    const [rows] = await pool.execute(
        `
        SELECT
            m.id,
            m.sender_id,
            m.body,
            m.read_at,
            m.created_at,
            u.full_name
        FROM messages m
        JOIN users u ON u.id = m.sender_id
        WHERE m.conversation_id = ?
        ORDER BY m.created_at ASC, m.id ASC
        `,
        [conversationId]
    );

    return rows;
}

export async function insertConversationMessage(
    conversationId,
    senderId,
    body
) {
    const [result] = await pool.execute(
        `
        INSERT INTO messages (
            conversation_id,
            sender_id,
            body
        )
        VALUES (?, ?, ?)
        `,
        [conversationId, senderId, body]
    );

    await pool.execute(
        `
        UPDATE conversations
        SET updated_at = UTC_TIMESTAMP()
        WHERE id = ?
        `,
        [conversationId]
    );

    return result.insertId;
}

export async function markConversationRead(
    conversationId,
    userId
) {
    await pool.execute(
        `
        UPDATE messages
        SET read_at = UTC_TIMESTAMP()
        WHERE conversation_id = ?
          AND sender_id <> ?
          AND read_at IS NULL
        `,
        [conversationId, userId]
    );
}
