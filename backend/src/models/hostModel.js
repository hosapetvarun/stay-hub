import pool from "../config/database.js";

export async function activateHostAccount(userId) {
    await pool.execute(
        `UPDATE users SET role = 'host' WHERE id = ?`,
        [userId]
    );

    const [rows] = await pool.execute(
        `SELECT id, full_name, email, role FROM users WHERE id = ? LIMIT 1`,
        [userId]
    );

    return rows[0] || null;
}

export async function getHostProperties(hostId) {
    const [rows] = await pool.execute(
        `
        SELECT
            p.*,
            (SELECT COUNT(*) FROM bookings b WHERE b.property_id = p.id) AS booking_count
        FROM properties p
        WHERE p.host_id = ?
        ORDER BY p.updated_at DESC, p.id DESC
        `,
        [hostId]
    );

    if (rows.length === 0) {
        return [];
    }

    const ids = rows.map((row) => row.id);
    const placeholders = ids.map(() => "?").join(",");

    const [images] = await pool.query(
        `
        SELECT property_id, image_url, is_cover, display_order
        FROM property_images
        WHERE property_id IN (${placeholders})
        ORDER BY property_id, is_cover DESC, display_order ASC, id ASC
        `,
        ids
    );

    const [amenities] = await pool.query(
        `
        SELECT pa.property_id, a.name
        FROM property_amenities pa
        JOIN amenities a ON a.id = pa.amenity_id
        WHERE pa.property_id IN (${placeholders})
        `,
        ids
    );

    return rows.map((property) => ({
        ...property,
        images: images.filter((image) =>
            String(image.property_id) === String(property.id)
        ),
        amenities: amenities
            .filter((amenity) =>
                String(amenity.property_id) === String(property.id)
            )
            .map((amenity) => amenity.name)
    }));
}

export async function getHostProperty(hostId, propertyId) {
    const [rows] = await pool.execute(
        `SELECT * FROM properties WHERE id = ? AND host_id = ? LIMIT 1`,
        [propertyId, hostId]
    );

    if (!rows[0]) {
        return null;
    }

    const [images] = await pool.execute(
        `
        SELECT image_url
        FROM property_images
        WHERE property_id = ?
        ORDER BY is_cover DESC, display_order ASC, id ASC
        LIMIT 10
        `,
        [propertyId]
    );

    return {
        ...rows[0],
        images: images.map((image) => image.image_url)
    };
}

export async function createHostProperty(hostId, property) {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const [result] = await connection.execute(
            `
            INSERT INTO properties (
                host_id, title, description, location, city, country,
                category, property_type, nightly_price, max_guests,
                bedrooms, beds, bathrooms, check_in_time, check_out_time,
                house_rules, status, is_demo, featured
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft', FALSE, FALSE)
            `,
            [
                hostId,
                property.title,
                property.description,
                property.location,
                property.city,
                property.country,
                property.category,
                property.property_type,
                property.nightly_price,
                property.max_guests,
                property.bedrooms,
                property.beds,
                property.bathrooms,
                property.check_in_time,
                property.check_out_time,
                property.house_rules
            ]
        );

        const propertyId = result.insertId;

        await replacePropertyImages(connection, propertyId, property.images);
        await replacePropertyAmenities(connection, propertyId, property.amenities);

        await connection.commit();
        return getHostProperty(hostId, propertyId);
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}

export async function updateHostProperty(hostId, propertyId, property) {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const [owned] = await connection.execute(
            `SELECT id FROM properties WHERE id = ? AND host_id = ? LIMIT 1`,
            [propertyId, hostId]
        );

        if (!owned[0]) {
            await connection.rollback();
            return null;
        }

        await connection.execute(
            `
            UPDATE properties
            SET
                title = ?,
                description = ?,
                location = ?,
                city = ?,
                country = ?,
                category = ?,
                property_type = ?,
                nightly_price = ?,
                max_guests = ?,
                bedrooms = ?,
                beds = ?,
                bathrooms = ?,
                check_in_time = ?,
                check_out_time = ?,
                house_rules = ?
            WHERE id = ? AND host_id = ?
            `,
            [
                property.title,
                property.description,
                property.location,
                property.city,
                property.country,
                property.category,
                property.property_type,
                property.nightly_price,
                property.max_guests,
                property.bedrooms,
                property.beds,
                property.bathrooms,
                property.check_in_time,
                property.check_out_time,
                property.house_rules,
                propertyId,
                hostId
            ]
        );

        await replacePropertyImages(connection, propertyId, property.images);
        await replacePropertyAmenities(connection, propertyId, property.amenities);

        await connection.commit();
        return getHostProperty(hostId, propertyId);
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}

export async function setHostPropertyStatus(hostId, propertyId, status) {
    const [result] = await pool.execute(
        `
        UPDATE properties
        SET status = ?
        WHERE id = ? AND host_id = ?
        `,
        [status, propertyId, hostId]
    );

    return result.affectedRows > 0;
}

async function replacePropertyImages(connection, propertyId, images) {
    await connection.execute(
        `DELETE FROM property_images WHERE property_id = ?`,
        [propertyId]
    );

    for (let index = 0; index < images.length; index += 1) {
        await connection.execute(
            `
            INSERT INTO property_images (
                property_id,
                image_url,
                is_cover,
                display_order
            )
            VALUES (?, ?, ?, ?)
            `,
            [
                propertyId,
                images[index],
                index === 0,
                index
            ]
        );
    }
}

async function replacePropertyAmenities(connection, propertyId, amenities) {
    await connection.execute(
        `DELETE FROM property_amenities WHERE property_id = ?`,
        [propertyId]
    );

    for (const name of amenities) {
        await connection.execute(
            `
            INSERT IGNORE INTO amenities (name)
            VALUES (?)
            `,
            [name]
        );

        await connection.execute(
            `
            INSERT IGNORE INTO property_amenities (
                property_id,
                amenity_id
            )
            SELECT ?, id
            FROM amenities
            WHERE name = ?
            `,
            [propertyId, name]
        );
    }
}

export async function refreshCompletedBookings() {
    await pool.execute(`
        UPDATE bookings
        SET status = 'expired'
        WHERE status = 'pending'
          AND check_in <= CURRENT_DATE()
    `);

    await pool.execute(`
        UPDATE bookings
        SET status = 'completed'
        WHERE status = 'confirmed'
          AND check_out < CURRENT_DATE()
    `);
}

export async function getHostBookings(hostId, filters = {}) {
    await refreshCompletedBookings();

    const conditions = ["p.host_id = ?"];
    const params = [hostId];

    if (filters.propertyId) {
        conditions.push("b.property_id = ?");
        params.push(filters.propertyId);
    }

    if (filters.status) {
        conditions.push("b.status = ?");
        params.push(filters.status);
    }

    const [rows] = await pool.execute(
        `
        SELECT
            b.id,
            COALESCE(b.booking_reference, CONCAT('SH-', b.id)) AS booking_reference,
            b.property_id,
            b.guest_id,
            DATE_FORMAT(b.check_in, '%Y-%m-%d') AS check_in,
            DATE_FORMAT(b.check_out, '%Y-%m-%d') AS check_out,
            b.guests,
            b.nightly_price,
            b.subtotal,
            b.service_fee,
            b.total_amount,
            b.status,
            b.created_at,
            b.updated_at,
            p.title AS property_title,
            p.city,
            p.country,
            u.full_name AS guest_name,
            u.email AS guest_email,
            (SELECT pi.image_url FROM property_images pi
             WHERE pi.property_id = p.id
             ORDER BY pi.is_cover DESC, pi.display_order ASC, pi.id ASC
             LIMIT 1) AS property_image
        FROM bookings b
        JOIN properties p ON p.id = b.property_id
        JOIN users u ON u.id = b.guest_id
        WHERE ${conditions.join(" AND ")}
        ORDER BY b.created_at DESC, b.id DESC
        `,
        params
    );

    return rows;
}

export async function setHostBookingStatus(hostId, bookingId, nextStatus) {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        await connection.execute(`
            UPDATE bookings b
            JOIN properties p ON p.id = b.property_id
            SET b.status = 'expired'
            WHERE b.status = 'pending'
              AND b.check_in <= CURRENT_DATE()
              AND p.host_id = ?
        `, [hostId]);

        await connection.execute(`
            UPDATE bookings b
            JOIN properties p ON p.id = b.property_id
            SET b.status = 'completed'
            WHERE b.status = 'confirmed'
              AND b.check_out < CURRENT_DATE()
              AND p.host_id = ?
        `, [hostId]);

        const [rows] = await connection.execute(
            `
            SELECT
                b.id,
                b.status,
                b.property_id,
                DATE_FORMAT(b.check_in, '%Y-%m-%d') AS check_in,
                DATE_FORMAT(b.check_out, '%Y-%m-%d') AS check_out,
                p.host_id
            FROM bookings b
            JOIN properties p ON p.id = b.property_id
            WHERE b.id = ?
            FOR UPDATE
            `,
            [bookingId]
        );

        const booking = rows[0];
        if (!booking) {
            await connection.rollback();
            return { error: "not_found" };
        }
        if (Number(booking.host_id) !== Number(hostId)) {
            await connection.rollback();
            return { error: "forbidden" };
        }

        await connection.execute(
            `SELECT id FROM properties WHERE id = ? FOR UPDATE`,
            [booking.property_id]
        );

        const allowed = {
            pending: ["confirmed", "rejected", "cancelled"],
            confirmed: ["cancelled", "completed"],
            rejected: [],
            cancelled: [],
            completed: [],
            expired: []
        };

        if (!allowed[booking.status]?.includes(nextStatus)) {
            await connection.rollback();
            return { error: "invalid_transition", currentStatus: booking.status };
        }

        const [todayRows] = await connection.execute(
            `SELECT DATE_FORMAT(CURRENT_DATE(), '%Y-%m-%d') AS today`
        );
        const today = todayRows[0]?.today;

        if (
            ["confirmed", "rejected", "cancelled"].includes(nextStatus) &&
            booking.status === "pending" &&
            String(booking.check_in).slice(0, 10) <= String(today)
        ) {
            await connection.rollback();
            return { error: "check_in_started", currentStatus: "expired" };
        }

        if (
            nextStatus === "cancelled" &&
            booking.status === "confirmed" &&
            String(booking.check_in).slice(0, 10) <= String(today)
        ) {
            await connection.rollback();
            return { error: "check_in_started", currentStatus: "confirmed" };
        }

        if (nextStatus === "completed") {
            if (String(booking.check_out).slice(0, 10) >= String(today)) {
                await connection.rollback();
                return { error: "stay_not_finished", currentStatus: booking.status };
            }
        }

        if (nextStatus === "confirmed") {
            const [conflicts] = await connection.execute(
                `
                SELECT id
                FROM bookings
                WHERE property_id = ?
                  AND id <> ?
                  AND status = 'confirmed'
                  AND check_in < ?
                  AND check_out > ?
                LIMIT 1
                FOR UPDATE
                `,
                [
                    booking.property_id,
                    bookingId,
                    booking.check_out,
                    booking.check_in
                ]
            );

            if (conflicts.length > 0) {
                await connection.rollback();
                return { error: "double_booking", currentStatus: "pending" };
            }
        }

        await connection.execute(
            `UPDATE bookings SET status = ? WHERE id = ?`,
            [nextStatus, bookingId]
        );

        await connection.commit();
        return { success: true, status: nextStatus };
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}

export async function getHostEarnings(hostId) {
    await refreshCompletedBookings();

    const [[totals]] = await pool.execute(
        `
        SELECT
            COALESCE(SUM(CASE WHEN b.status IN ('confirmed','completed') THEN b.total_amount ELSE 0 END), 0) AS total_booking_revenue,
            COALESCE(SUM(CASE WHEN b.status = 'confirmed' THEN b.total_amount ELSE 0 END), 0) AS confirmed_revenue,
            COALESCE(SUM(CASE WHEN b.status = 'completed' THEN b.total_amount ELSE 0 END), 0) AS completed_revenue,
            SUM(CASE WHEN b.status IN ('pending','confirmed') AND b.check_in >= CURRENT_DATE() THEN 1 ELSE 0 END) AS upcoming_reservations,
            SUM(CASE WHEN b.status = 'completed' THEN 1 ELSE 0 END) AS completed_stays
        FROM bookings b
        JOIN properties p ON p.id = b.property_id
        WHERE p.host_id = ?
        `,
        [hostId]
    );

    const [monthly] = await pool.execute(
        `
        SELECT
            DATE_FORMAT(b.check_in, '%Y-%m') AS month,
            COALESCE(SUM(b.total_amount), 0) AS revenue,
            COUNT(*) AS booking_count
        FROM bookings b
        JOIN properties p ON p.id = b.property_id
        WHERE p.host_id = ?
          AND b.status IN ('confirmed','completed')
        GROUP BY DATE_FORMAT(b.check_in, '%Y-%m')
        ORDER BY month DESC
        `,
        [hostId]
    );

    const [history] = await pool.execute(
        `
        SELECT
            b.id,
            COALESCE(b.booking_reference, CONCAT('SH-', b.id)) AS booking_reference,
            b.property_id,
            p.title AS property_title,
            DATE_FORMAT(b.check_in, '%Y-%m-%d') AS check_in,
            DATE_FORMAT(b.check_out, '%Y-%m-%d') AS check_out,
            b.status,
            b.total_amount,
            b.created_at
        FROM bookings b
        JOIN properties p ON p.id = b.property_id
        WHERE p.host_id = ?
        ORDER BY b.created_at DESC, b.id DESC
        `,
        [hostId]
    );

    return {
        ...totals,
        monthly,
        history
    };
}
