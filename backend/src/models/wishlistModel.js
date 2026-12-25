import pool from "../config/database.js";

export async function getUserWishlistPropertyIds(userId) {
    const [rows] = await pool.execute(
        `
        SELECT property_id
        FROM wishlists
        WHERE user_id = ?
        ORDER BY created_at DESC
        `,
        [userId]
    );

    return rows.map((row) => String(row.property_id));
}

export async function propertyExists(propertyId) {
    const [rows] = await pool.execute(
        `
        SELECT id
        FROM properties
        WHERE id = ? AND status = 'published'
        LIMIT 1
        `,
        [propertyId]
    );

    return Boolean(rows[0]);
}

export async function addWishlistProperty(userId, propertyId) {
    await pool.execute(
        `
        INSERT IGNORE INTO wishlists (
            user_id,
            property_id
        )
        VALUES (?, ?)
        `,
        [userId, propertyId]
    );
}

export async function removeWishlistProperty(userId, propertyId) {
    await pool.execute(
        `
        DELETE FROM wishlists
        WHERE user_id = ? AND property_id = ?
        `,
        [userId, propertyId]
    );
}

export async function mergeWishlistProperties(userId, propertyIds) {
    for (const propertyId of propertyIds) {
        if (await propertyExists(propertyId)) {
            await addWishlistProperty(userId, propertyId);
        }
    }

    return getUserWishlistPropertyIds(userId);
}
