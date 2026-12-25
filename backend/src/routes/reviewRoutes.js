import { Router } from "express";
import { requireSession } from "../middleware/requireSession.js";
import { verifyOrigin } from "../middleware/verifyOrigin.js";
import { verifyCsrf } from "../middleware/csrfProtection.js";
import {
    listPropertyReviews,
    createReview
} from "../controllers/reviewController.js";

const router = Router();

router.get(
    "/property/:propertyId",
    listPropertyReviews
);

router.post(
    "/",
    requireSession,
    verifyOrigin,
    verifyCsrf,
    createReview
);

export default router;
