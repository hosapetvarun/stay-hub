import { Router } from "express";
import { requireSession } from "../middleware/requireSession.js";
import { verifyOrigin } from "../middleware/verifyOrigin.js";
import { verifyCsrf } from "../middleware/csrfProtection.js";
import {
    activateHost,
    listHostProperties,
    createProperty,
    updateProperty,
    publishProperty,
    unpublishProperty,
    listHostBookings,
    updateHostBookingStatus,
    getHostBookingEarnings
} from "../controllers/hostController.js";

const router = Router();

router.use(requireSession);

router.post(
    "/activate",
    verifyOrigin,
    verifyCsrf,
    activateHost
);

router.get("/properties", listHostProperties);

router.post(
    "/properties",
    verifyOrigin,
    verifyCsrf,
    createProperty
);

router.put(
    "/properties/:propertyId",
    verifyOrigin,
    verifyCsrf,
    updateProperty
);

router.patch(
    "/properties/:propertyId/publish",
    verifyOrigin,
    verifyCsrf,
    publishProperty
);

router.patch(
    "/properties/:propertyId/unpublish",
    verifyOrigin,
    verifyCsrf,
    unpublishProperty
);

router.get("/bookings", listHostBookings);

router.patch(
    "/bookings/:bookingId/status",
    verifyOrigin,
    verifyCsrf,
    updateHostBookingStatus
);

router.get("/earnings", getHostBookingEarnings);

export default router;
