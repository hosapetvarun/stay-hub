import { Router } from "express";
import { requireSession } from "../middleware/requireSession.js";
import { verifyOrigin } from "../middleware/verifyOrigin.js";
import { verifyCsrf } from "../middleware/csrfProtection.js";
import {
    getWishlist,
    saveWishlistProperty,
    deleteWishlistProperty,
    mergeWishlist
} from "../controllers/wishlistController.js";

const router = Router();

router.use(requireSession);

router.get("/", getWishlist);

router.post(
    "/",
    verifyOrigin,
    verifyCsrf,
    saveWishlistProperty
);

router.post(
    "/merge",
    verifyOrigin,
    verifyCsrf,
    mergeWishlist
);

router.delete(
    "/:propertyId",
    verifyOrigin,
    verifyCsrf,
    deleteWishlistProperty
);

export default router;
