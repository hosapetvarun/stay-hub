import { Router } from "express";
import { requireSession } from "../middleware/requireSession.js";
import { verifyOrigin } from "../middleware/verifyOrigin.js";
import { verifyCsrf } from "../middleware/csrfProtection.js";
import {
    listConversations,
    openConversation,
    getConversation,
    sendMessage
} from "../controllers/messageController.js";

const router = Router();

router.use(requireSession);

router.get("/conversations", listConversations);

router.post(
    "/conversations",
    verifyOrigin,
    verifyCsrf,
    openConversation
);

router.get(
    "/conversations/:conversationId",
    getConversation
);

router.post(
    "/conversations/:conversationId/messages",
    verifyOrigin,
    verifyCsrf,
    sendMessage
);

export default router;
