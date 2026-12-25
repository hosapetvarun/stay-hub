import { Router } from "express";

import {
    createBooking,
    getMyBookings,
    getBookingDetails,
    cancelBookingController
} from "../controllers/bookingController.js";

import {
    requireSession
} from "../middleware/requireSession.js";

import {
    verifyOrigin
} from "../middleware/verifyOrigin.js";

import {
    verifyCsrf
} from "../middleware/csrfProtection.js";

/* ============================================
   STAY HUB
   BOOKING ROUTES
============================================ */

const router = Router();

/* ============================================
   REQUIRE AUTHENTICATION
   FOR ALL BOOKING ROUTES
============================================ */

router.use(requireSession);

/* ============================================
   CREATE BOOKING
   POST /api/bookings
============================================ */

router.post(
    "/",
    verifyOrigin,
    verifyCsrf,
    createBooking
);

/* ============================================
   MY BOOKINGS
   GET /api/bookings/my
============================================ */

router.get(
    "/my",
    getMyBookings
);

/* ============================================
   BOOKING DETAILS
   GET /api/bookings/:id
============================================ */

router.get(
    "/:id",
    getBookingDetails
);

/* ============================================
   CANCEL BOOKING
   PATCH /api/bookings/:id/cancel
============================================ */

router.patch(
    "/:id/cancel",
    verifyOrigin,
    verifyCsrf,
    cancelBookingController
);

export default router;