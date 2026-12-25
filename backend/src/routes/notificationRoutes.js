import { Router } from "express";
import { requireSession } from "../middleware/requireSession.js";
import { verifyOrigin } from "../middleware/verifyOrigin.js";
import { verifyCsrf } from "../middleware/csrfProtection.js";
import {
    listNotifications,
    readNotification,
    readAllNotifications
} from "../controllers/notificationController.js";

const router = Router();

router.use(requireSession);

router.get("/", listNotifications);

router.patch(
    "/read-all",
    verifyOrigin,
    verifyCsrf,
    readAllNotifications
);

router.patch(
    "/:notificationId/read",
    verifyOrigin,
    verifyCsrf,
    readNotification
);

export default router;
