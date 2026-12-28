import pool from "../config/database.js";

/* ============================================
   STAY HUB
   BOOKING MODEL
============================================ */


/* ============================================
   START BOOKING TRANSACTION
============================================ */

export async function beginBookingTransaction() {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    return connection;
  } catch (error) {
    connection.release();
    throw error;
  }
}


/* ============================================
   LOCK PROPERTY FOR BOOKING
============================================ */

export async function lockPropertyForBooking(
  connection,
  propertyId
) {
  const [rows] = await connection.execute(
    `
    SELECT
      id,
      host_id,
      title,
      nightly_price,
      max_guests,
      status
    FROM properties
    WHERE id = ?
    FOR UPDATE
    `,
    [propertyId]
  );

  return rows[0] || null;
}


/* ============================================
   CHECK OVERLAPPING BOOKINGS

   Pending and confirmed bookings
   block availability.

   Cancelled and completed bookings
   do not block availability.
============================================ */

export async function findOverlappingBooking(
  connection,
  propertyId,
  checkIn,
  checkOut
) {
  const [rows] = await connection.execute(
    `
    SELECT
      id
    FROM bookings
    WHERE property_id = ?
      AND status IN ('pending', 'confirmed')
      AND check_in < ?
      AND check_out > ?
    LIMIT 1
    `,
    [
      propertyId,
      checkOut,
      checkIn
    ]
  );

  return rows[0] || null;
}

export async function refreshBookingStatuses(connection = pool) {
  await connection.execute(`
    UPDATE bookings
    SET status = 'expired'
    WHERE status = 'pending'
      AND check_in <= CURRENT_DATE()
  `);

  await connection.execute(`
    UPDATE bookings
    SET status = 'completed'
    WHERE status = 'confirmed'
      AND check_out < CURRENT_DATE()
  `);
}


/* ============================================
   CREATE BOOKING
============================================ */

export async function insertBooking(
  connection,
  booking
) {
  const {
    propertyId,
    guestId,
    checkIn,
    checkOut,
    guests,
    nightlyPrice,
    subtotal,
    serviceFee,
    totalAmount
  } = booking;
  const bookingReference =
    `SH-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

  const [result] = await connection.execute(
    `
    INSERT INTO bookings (
      booking_reference,
      property_id,
      guest_id,
      check_in,
      check_out,
      guests,
      nightly_price,
      subtotal,
      service_fee,
      total_amount,
      status
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
    `,
    [
      bookingReference,
      propertyId,
      guestId,
      checkIn,
      checkOut,
      guests,
      nightlyPrice,
      subtotal,
      serviceFee,
      totalAmount
    ]
  );

  return {
    id: result.insertId,
    bookingReference
  };
}


/* ============================================
   GET USER BOOKINGS
============================================ */

export async function getBookingsByGuest(
  guestId
) {
  await refreshBookingStatuses(pool);

  const [rows] = await pool.execute(
    `
    SELECT
      b.id,
      COALESCE(b.booking_reference, CONCAT('SH-', LPAD(CAST(b.id AS CHAR), 10, '0'))) AS booking_reference,
      b.property_id,

      p.title AS property_title,
      p.city,
      p.country,
      (SELECT pi.image_url FROM property_images pi
       WHERE pi.property_id = p.id
       ORDER BY pi.is_cover DESC, pi.display_order ASC, pi.id ASC
       LIMIT 1) AS property_image,

      DATE_FORMAT(
        b.check_in,
        '%Y-%m-%d'
      ) AS check_in,

      DATE_FORMAT(
        b.check_out,
        '%Y-%m-%d'
      ) AS check_out,

      b.guests,
      b.nightly_price,
      b.subtotal,
      b.service_fee,
      b.total_amount,
      b.status,
      b.created_at

    FROM bookings b

    JOIN properties p
      ON p.id = b.property_id

    WHERE b.guest_id = ?

    ORDER BY
      b.created_at DESC,
      b.id DESC
    `,
    [guestId]
  );

  return rows;
}


/* ============================================
   GET BOOKING BY ID AND OWNER
============================================ */

export async function getBookingById(
  bookingId,
  guestId
) {
  await refreshBookingStatuses(pool);

  const [rows] = await pool.execute(
    `
    SELECT
      b.id,
      COALESCE(b.booking_reference, CONCAT('SH-', LPAD(CAST(b.id AS CHAR), 10, '0'))) AS booking_reference,
      b.property_id,
      b.guest_id,

      p.title AS property_title,
      p.city,
      p.country,
      (SELECT pi.image_url FROM property_images pi
       WHERE pi.property_id = p.id
       ORDER BY pi.is_cover DESC, pi.display_order ASC, pi.id ASC
       LIMIT 1) AS property_image,

      DATE_FORMAT(
        b.check_in,
        '%Y-%m-%d'
      ) AS check_in,

      DATE_FORMAT(
        b.check_out,
        '%Y-%m-%d'
      ) AS check_out,

      b.guests,
      b.nightly_price,
      b.subtotal,
      b.service_fee,
      b.total_amount,
      b.status,
      b.created_at,
      b.updated_at

    FROM bookings b

    JOIN properties p
      ON p.id = b.property_id

    WHERE b.id = ?
      AND b.guest_id = ?

    LIMIT 1
    `,
    [
      bookingId,
      guestId
    ]
  );

  return rows[0] || null;
}


/* ============================================
   CANCEL BOOKING

   Only the booking owner can cancel.

   Only pending or confirmed bookings
   can change to cancelled.

   Cancellation must happen before
   the scheduled check-in date.
============================================ */

export async function cancelBooking(
  bookingId,
  guestId
) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [rows] = await connection.execute(
      `
      SELECT
        id,
        status,
        DATE_FORMAT(check_in, '%Y-%m-%d') AS check_in,
        DATE_FORMAT(CURRENT_DATE(), '%Y-%m-%d') AS today
      FROM bookings
      WHERE id = ?
        AND guest_id = ?
      FOR UPDATE
      `,
      [bookingId, guestId]
    );

    const booking = rows[0];

    if (!booking) {
      await connection.rollback();
      return "not_found";
    }

    if (!["pending", "confirmed"].includes(booking.status)) {
      await connection.rollback();
      return "not_eligible";
    }

    if (String(booking.check_in).slice(0, 10) <= String(booking.today).slice(0, 10)) {
      await connection.rollback();
      return "check_in_started";
    }

    const [updateResult] = await connection.execute(
      `
      UPDATE bookings
      SET status = 'cancelled'
      WHERE id = ?
        AND guest_id = ?
        AND status IN ('pending', 'confirmed')
        AND check_in > CURRENT_DATE()
      `,
      [bookingId, guestId]
    );

    if (updateResult.affectedRows !== 1) {
      await connection.rollback();
      return "not_eligible";
    }

    await connection.commit();
    return "cancelled";
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}


/* ============================================
   COMMIT TRANSACTION
============================================ */

export async function commitBookingTransaction(
  connection
) {
  await connection.commit();
}


/* ============================================
   ROLLBACK TRANSACTION
============================================ */

export async function rollbackBookingTransaction(
  connection
) {
  await connection.rollback();
}


/* ============================================
   RELEASE CONNECTION
============================================ */

export function releaseBookingConnection(
  connection
) {
  connection.release();
}