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

  const [result] = await connection.execute(
    `
    INSERT INTO bookings (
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
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
    `,
    [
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

  return result.insertId;
}


/* ============================================
   GET USER BOOKINGS
============================================ */

export async function getBookingsByGuest(
  guestId
) {
  const [rows] = await pool.execute(
    `
    SELECT
      b.id,
      b.property_id,

      p.title AS property_title,
      p.city,
      p.country,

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
  const [rows] = await pool.execute(
    `
    SELECT
      b.id,
      b.property_id,
      b.guest_id,

      p.title AS property_title,
      p.city,
      p.country,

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
  const [result] = await pool.execute(
    `
    UPDATE bookings
    SET status = 'cancelled'
    WHERE id = ?
      AND guest_id = ?
      AND status IN ('pending', 'confirmed')
      AND check_in > CURRENT_DATE()
    `,
    [
      bookingId,
      guestId
    ]
  );

  return result.affectedRows > 0;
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