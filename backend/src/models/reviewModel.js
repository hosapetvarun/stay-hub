import pool from "../config/database.js";

export async function getPropertyReviews(propertyId, limit = 20, offset = 0) {
    const [rows] = await pool.execute(
        `
        SELECT
            r.id,
            r.property_id,
            r.booking_id,
            r.rating,
            r.comment,
            r.created_at,
            u.full_name
        FROM reviews r
        JOIN users u ON u.id = r.user_id
        WHERE r.property_id = ?
        ORDER BY r.created_at DESC, r.id DESC
        LIMIT ? OFFSET ?
        `,
        [propertyId, limit, offset]
    );

    return rows;
}

export async function getPropertyReviewSummary(propertyId) {
    const [rows] = await pool.execute(
        `
        SELECT
            COUNT(*) AS review_count,
            AVG(rating) AS average_rating
        FROM reviews
        WHERE property_id = ?
        `,
        [propertyId]
    );

    const row = rows[0];
    return {
        reviewCount: Number(row?.review_count || 0),
        averageRating:
            row?.average_rating === null
                ? null
                : Number(row.average_rating)
    };
}

export async function findEligibleBooking(
    userId,
    propertyId,
    bookingId
) {
    const [rows] = await pool.execute(
        `
        SELECT id, status, check_out
        FROM bookings
        WHERE id = ?
          AND property_id = ?
          AND guest_id = ?
          AND status IN ('confirmed', 'completed')
          AND check_out <= UTC_DATE()
        LIMIT 1
        `,
        [bookingId, propertyId, userId]
    );

    return rows[0] || null;
}

export async function findReviewByBooking(bookingId) {
    const [rows] = await pool.execute(
        `
        SELECT id
        FROM reviews
        WHERE booking_id = ?
        LIMIT 1
        `,
        [bookingId]
    );

    return rows[0] || null;
}

export async function insertReview(
    propertyId,
    userId,
    bookingId,
    rating,
    comment
) {
    const [result] = await pool.execute(
        `
        INSERT INTO reviews (
            property_id,
            user_id,
            booking_id,
            rating,
            comment
        )
        VALUES (?, ?, ?, ?, ?)
        `,
        [
            propertyId,
            userId,
            bookingId,
            rating,
            comment
        ]
    );

    return result.insertId;
}
