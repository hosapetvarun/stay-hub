import {
    beginBookingTransaction,
    lockPropertyForBooking,
    findOverlappingBooking,
    insertBooking,
    getBookingsByGuest,
    getBookingById,
    cancelBooking,
    commitBookingTransaction,
    rollbackBookingTransaction,
    releaseBookingConnection,
    refreshBookingStatuses
} from "../models/bookingModel.js";

/* ============================================
   STAY HUB
   BOOKING SERVICE
============================================ */

const MILLISECONDS_PER_DAY = 86400000;
const MAX_BOOKING_NIGHTS = 365;

/* ============================================
   BOOKING ERROR
============================================ */

export class BookingError extends Error {
    constructor(message, statusCode = 400) {
        super(message);

        this.name = "BookingError";
        this.statusCode = statusCode;
    }
}

/* ============================================
   VALIDATE POSITIVE INTEGER
============================================ */

function validatePositiveInteger(value, field) {
    if (
        typeof value !== "number" ||
        !Number.isSafeInteger(value) ||
        value < 1
    ) {
        throw new BookingError(
            `${field} must be a positive integer`
        );
    }

    return value;
}

/* ============================================
   VALIDATE BOOKING DATE
============================================ */

function parseBookingDate(value, field) {
    if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        throw new BookingError(
            `${field} must use YYYY-MM-DD format`
        );
    }

    const date = new Date(`${value}T00:00:00.000Z`);

    if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== value
    ) {
        throw new BookingError(
            `${field} is not a valid date`
        );
    }

    return date;
}

/* ============================================
   VALIDATE DATE RANGE
============================================ */

function validateDateRange(checkIn, checkOut) {
    const arrival = parseBookingDate(
        checkIn,
        "checkIn"
    );

    const departure = parseBookingDate(
        checkOut,
        "checkOut"
    );

    const today = new Date();
    const todayString = [
        today.getUTCFullYear(),
        String(today.getUTCMonth() + 1).padStart(2, "0"),
        String(today.getUTCDate()).padStart(2, "0")
    ].join("-");

    if (checkIn < todayString) {
        throw new BookingError(
            "Check-in date cannot be in the past"
        );
    }

    if (departure <= arrival) {
        throw new BookingError(
            "Check-out must be after check-in"
        );
    }

    const nights = Math.round(
        (departure.getTime() - arrival.getTime()) /
        MILLISECONDS_PER_DAY
    );

    if (nights > MAX_BOOKING_NIGHTS) {
        throw new BookingError(
            `Bookings cannot exceed ${MAX_BOOKING_NIGHTS} nights`
        );
    }

    return nights;
}

/* ============================================
   PRICE CALCULATION

   Store financial amounts using integer
   paise during calculation.
============================================ */

function calculateBookingPrice(
    nightlyPrice,
    nights
) {
    const price = Number(nightlyPrice);

    if (
        !Number.isFinite(price) ||
        price < 0
    ) {
        throw new BookingError(
            "Invalid property price",
            500
        );
    }

    const nightlyPaise = Math.round(price * 100);

    if (
        !Number.isSafeInteger(nightlyPaise)
    ) {
        throw new BookingError(
            "Property price exceeds supported limits",
            500
        );
    }

    const subtotalPaise = nightlyPaise * nights;

    if (
        !Number.isSafeInteger(subtotalPaise)
    ) {
        throw new BookingError(
            "Booking total exceeds supported limits"
        );
    }

    const maximumDatabaseAmount = 99999999999999;

    if (
        subtotalPaise > maximumDatabaseAmount
    ) {
        throw new BookingError(
            "Booking total exceeds the allowed amount"
        );
    }

    const serviceFeePaise = 0;

    const totalPaise =
        subtotalPaise + serviceFeePaise;

    return {
        nightlyPrice: nightlyPaise / 100,
        subtotal: subtotalPaise / 100,
        serviceFee: 0,
        totalAmount: totalPaise / 100
    };
}

/* ============================================
   CREATE BOOKING
============================================ */

export async function createBookingForUser(
    guestId,
    bookingData
) {
    const userId = validatePositiveInteger(
        guestId,
        "User ID"
    );

    if (
        !bookingData ||
        typeof bookingData !== "object" ||
        Array.isArray(bookingData)
    ) {
        throw new BookingError(
            "Booking information is required"
        );
    }

    const {
        propertyId,
        checkIn,
        checkOut,
        guests
    } = bookingData;

    const validPropertyId = validatePositiveInteger(
        propertyId,
        "Property ID"
    );

    const validGuests = validatePositiveInteger(
        guests,
        "Guest count"
    );

    const nights = validateDateRange(
        checkIn,
        checkOut
    );

    let connection;
    let transactionStarted = false;

    try {
        connection = await beginBookingTransaction();

        transactionStarted = true;

        await refreshBookingStatuses(connection);

        /* LOCK PROPERTY */

        const property = await lockPropertyForBooking(
            connection,
            validPropertyId
        );

        if (!property) {
            throw new BookingError(
                "Property not found",
                404
            );
        }

        /* CHECK PROPERTY STATUS */

        if (property.status !== "published") {
            throw new BookingError(
                "This property is not available for booking",
                400
            );
        }

        /* CHECK GUEST CAPACITY */

        if (validGuests > property.max_guests) {
            throw new BookingError(
                `This property allows a maximum of ${property.max_guests} guests`
            );
        }

        /* CHECK DATE AVAILABILITY */

        const existingBooking =
            await findOverlappingBooking(
                connection,
                validPropertyId,
                checkIn,
                checkOut
            );

        if (existingBooking) {
            throw new BookingError(
                "Property is already booked for the selected dates",
                409
            );
        }

        /* CALCULATE SERVER-SIDE PRICE */

        const price = calculateBookingPrice(
            property.nightly_price,
            nights
        );

        /* SAVE BOOKING */

        const insertedBooking = await insertBooking(
            connection,
            {
                propertyId: validPropertyId,
                guestId: userId,
                checkIn,
                checkOut,
                guests: validGuests,
                nightlyPrice: price.nightlyPrice,
                subtotal: price.subtotal,
                serviceFee: price.serviceFee,
                totalAmount: price.totalAmount
            }
        );

        /* COMMIT */

        await commitBookingTransaction(
            connection
        );

        transactionStarted = false;

        return {
            id: insertedBooking.id,
            bookingReference: insertedBooking.bookingReference,
            propertyId: validPropertyId,
            propertyTitle: property.title,
            checkIn,
            checkOut,
            guests: validGuests,
            nights,
            ...price,
            status: "pending"
        };

    } catch (error) {
        if (transactionStarted && connection) {
            try {
                await rollbackBookingTransaction(
                    connection
                );
            } catch (rollbackError) {
                console.error(
                    "Booking rollback failed:",
                    rollbackError
                );
            }
        }

        throw error;

    } finally {
        if (connection) {
            releaseBookingConnection(
                connection
            );
        }
    }
}

/* ============================================
   GET MY BOOKINGS
============================================ */

export async function getUserBookings(userId) {
    const validUserId = validatePositiveInteger(
        userId,
        "User ID"
    );

    return getBookingsByGuest(
        validUserId
    );
}

/* ============================================
   GET BOOKING DETAILS
============================================ */

export async function getUserBookingById(
    bookingId,
    userId
) {
    const validBookingId = validatePositiveInteger(
        bookingId,
        "Booking ID"
    );

    const validUserId = validatePositiveInteger(
        userId,
        "User ID"
    );

    const booking = await getBookingById(
        validBookingId,
        validUserId
    );

    if (!booking) {
        throw new BookingError(
            "Booking not found",
            404
        );
    }

    return booking;
}

/* ============================================
   CANCEL BOOKING
============================================ */

export async function cancelUserBooking(
    bookingId,
    userId
) {
    const validBookingId = validatePositiveInteger(
        bookingId,
        "Booking ID"
    );

    const validUserId = validatePositiveInteger(
        userId,
        "User ID"
    );

    const booking = await getBookingById(
        validBookingId,
        validUserId
    );

    if (!booking) {
        throw new BookingError(
            "Booking not found",
            404
        );
    }

    if (
        !["pending", "confirmed"].includes(
            booking.status
        )
    ) {
        throw new BookingError(
            "This booking cannot be cancelled",
            409
        );
    }

    const cancellationResult = await cancelBooking(
        validBookingId,
        validUserId
    );

    if (cancellationResult === "not_found") {
        throw new BookingError("Booking not found", 404);
    }

    if (cancellationResult === "not_eligible") {
        throw new BookingError(
            "Cancelled and completed bookings cannot be cancelled",
            409
        );
    }

    if (cancellationResult === "check_in_started") {
        throw new BookingError(
            "This booking can no longer be cancelled because check-in has started",
            409
        );
    }

    return {
        id: validBookingId,
        status: "cancelled",
        message: "Booking cancelled successfully"
    };
}