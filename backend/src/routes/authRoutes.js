import { Router } from "express";

import {
    register
} from "../controllers/authController.js";

import {
    registerLimiter
} from "../middleware/authLimiter.js";

import {
    verifyOrigin
} from "../middleware/verifyOrigin.js";

const router = Router();

router.post(
    "/register",
    verifyOrigin,
    registerLimiter,
    register
);

export default router;