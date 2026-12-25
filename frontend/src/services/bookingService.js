import api from "./api";

/* ============================================
   STAY HUB
   BOOKING SERVICE
============================================ */

/* ============================================
   GET CSRF TOKEN
============================================ */

async function getCsrfToken() {
    const response = await api.get("/session/csrf");

    const csrfToken = response.data?.data?.csrfToken;

    if (!csrfToken) {
        throw new Error(
            "Unable to retrieve CSRF token"
        );
    }

    return csrfToken;
}

/* ============================================
   CREATE BOOKING
============================================ */

export async function createBooking(bookingData) {
    const csrfToken = await getCsrfToken();

    const response = await api.post(
        "/bookings",
        {
            propertyId: bookingData.propertyId,
            checkIn: bookingData.checkIn,
            checkOut: bookingData.checkOut,
            guests: bookingData.guests
        },
        {
            headers: {
                "X-CSRF-Token": csrfToken
            }
        }
    );

    if (
        response.data?.success !== true ||
        !response.data?.data?.booking
    ) {
        throw new Error(
            "Booking creation failed"
        );
    }

    return response.data.data.booking;
}

/* ============================================
   GET MY BOOKINGS
============================================ */

export async function getMyBookings() {
    const response = await api.get("/bookings/my");

    if (
        response.data?.success !== true ||
        !Array.isArray(response.data?.data?.bookings)
    ) {
        throw new Error(
            "Unable to retrieve bookings"
        );
    }

    return response.data.data.bookings;
}

/* ============================================
   GET BOOKING DETAILS
============================================ */

export async function getBookingDetails(bookingId) {
    const response = await api.get(
        `/bookings/${encodeURIComponent(bookingId)}`
    );

    if (
        response.data?.success !== true ||
        !response.data?.data?.booking
    ) {
        throw new Error(
            "Unable to retrieve booking details"
        );
    }

    return response.data.data.booking;
}

/* ============================================
   CANCEL BOOKING
============================================ */

export async function cancelBooking(bookingId) {
    const csrfToken = await getCsrfToken();

    const response = await api.patch(
        `/bookings/${encodeURIComponent(bookingId)}/cancel`,
        {},
        {
            headers: {
                "X-CSRF-Token": csrfToken
            }
        }
    );

    if (response.data?.success !== true) {
        throw new Error(
            "Booking cancellation failed"
        );
    }

    return response.data.data.booking;
}

/* ============================================
   ERROR HANDLER
============================================ */

export function getBookingErrorMessage(error) {
    const serverMessage =
        error?.response?.data?.message;

    if (
        typeof serverMessage === "string" &&
        serverMessage.trim()
    ) {
        return serverMessage;
    }

    if (!error?.response) {
        return "Unable to connect to STAY HUB server.";
    }

    return "Something went wrong. Please try again.";
}