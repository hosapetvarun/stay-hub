import {
    createBookingForUser,
    getUserBookings,
    getUserBookingById,
    cancelUserBooking,
    BookingError
} from "../services/bookingService.js";

/* ============================================
   STAY HUB
   BOOKING CONTROLLER
============================================ */

/* ============================================
   ERROR HANDLER
============================================ */

function handleBookingError(error, res, next) {
    if (error instanceof BookingError) {
        return res.status(error.statusCode).json({
            success: false,
            message: error.message
        });
    }

    next(error);
}

/* ============================================
   VALIDATE ID
============================================ */

function parseId(value, field = "ID") {
    const text = String(value ?? "");

    if (!/^[1-9]\d*$/.test(text)) {
        throw new BookingError(
            `${field} must be a positive integer`,
            400
        );
    }

    const id = Number(text);

    if (!Number.isSafeInteger(id)) {
        throw new BookingError(
            `${field} is invalid`,
            400
        );
    }

    return id;
}

/* ============================================
   CREATE BOOKING

   POST /api/bookings
============================================ */

export async function createBooking(req, res, next) {
    try {
        const guestId = parseId(
            req.user.id,
            "User ID"
        );

        const {
            propertyId,
            checkIn,
            checkOut,
            guests
        } = req.body ?? {};

        const booking = await createBookingForUser(
            guestId,
            {
                propertyId: parseId(
                    propertyId,
                    "Property ID"
                ),

                checkIn,
                checkOut,

                guests: parseId(
                    guests,
                    "Guest count"
                )
            }
        );

        return res.status(201).json({
            success: true,
            message: "Booking created successfully",
            data: {
                booking
            }
        });

    } catch (error) {
        return handleBookingError(
            error,
            res,
            next
        );
    }
}

/* ============================================
   GET MY BOOKINGS

   GET /api/bookings/my
============================================ */

export async function getMyBookings(
    req,
    res,
    next
) {
    try {
        const userId = parseId(
            req.user.id,
            "User ID"
        );

        const bookings = await getUserBookings(
            userId
        );

        return res.status(200).json({
            success: true,
            data: {
                bookings
            }
        });

    } catch (error) {
        return handleBookingError(
            error,
            res,
            next
        );
    }
}

/* ============================================
   GET BOOKING DETAILS

   GET /api/bookings/:id
============================================ */

export async function getBookingDetails(
    req,
    res,
    next
) {
    try {
        const bookingId = parseId(
            req.params.id,
            "Booking ID"
        );

        const userId = parseId(
            req.user.id,
            "User ID"
        );

        const booking = await getUserBookingById(
            bookingId,
            userId
        );

        return res.status(200).json({
            success: true,
            data: {
                booking
            }
        });

    } catch (error) {
        return handleBookingError(
            error,
            res,
            next
        );
    }
}

/* ============================================
   CANCEL BOOKING

   PATCH /api/bookings/:id/cancel
============================================ */

export async function cancelBookingController(
    req,
    res,
    next
) {
    try {
        const bookingId = parseId(
            req.params.id,
            "Booking ID"
        );

        const userId = parseId(
            req.user.id,
            "User ID"
        );

        const result = await cancelUserBooking(
            bookingId,
            userId
        );

        return res.status(200).json({
            success: true,
            message: result.message,
            data: {
                booking: {
                    id: result.id,
                    status: result.status
                }
            }
        });

    } catch (error) {
        return handleBookingError(
            error,
            res,
            next
        );
    }
}