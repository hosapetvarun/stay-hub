import { Router } from "express";

import {
    sessionLogin,
    sessionMe,
    sessionLogout
} from "../controllers/sessionController.js";

import {
    requireSession
} from "../middleware/requireSession.js";

import {
    verifyOrigin
} from "../middleware/verifyOrigin.js";

import {
    getCsrfToken,
    verifyCsrf
} from "../middleware/csrfProtection.js";

import {
    loginLimiter
} from "../middleware/authLimiter.js";

const router = Router();

router.post(
    "/login",
    verifyOrigin,
    loginLimiter,
    sessionLogin
);

router.get(
    "/me",
    requireSession,
    sessionMe
);

router.get(
    "/csrf",
    requireSession,
    getCsrfToken
);

router.post(
    "/logout",
    verifyOrigin,
    requireSession,
    verifyCsrf,
    sessionLogout
);

export default router;