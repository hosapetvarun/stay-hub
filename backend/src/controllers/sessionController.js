import bcrypt from "bcrypt";

import {
    findUserByEmail
} from "../models/userModel.js";

import {
    createSession,
    revokeSession,
    SESSION_MAX_AGE
} from "../models/sessionModel.js";

const COOKIE_NAME = "stayhub_session";

function cookieOptions() {
    const isProduction = process.env.NODE_ENV === "production";

    return {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax",
        path: "/"
    };
}

export async function sessionLogin(
    req,
    res,
    next
) {
    try {
        const { email, password } = req.body || {};

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        const user = await findUserByEmail(
            email.trim().toLowerCase()
        );

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const passwordMatches = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordMatches) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const existingToken =
            req.cookies?.[COOKIE_NAME];

        if (existingToken) {
            await revokeSession(existingToken);
        }

        const token = await createSession(user.id);

        res.cookie(
            COOKIE_NAME,
            token,
            {
                ...cookieOptions(),
                maxAge: SESSION_MAX_AGE
            }
        );

        return res.status(200).json({
            success: true,
            message: "Login successful",
            data: {
                user: {
                    id: user.id,
                    full_name: user.full_name,
                    email: user.email,
                    role: user.role
                }
            }
        });

    } catch (error) {
        next(error);
    }
}

export async function sessionMe(
    req,
    res
) {
    return res.status(200).json({
        success: true,
        data: req.user
    });
}

export async function sessionLogout(
    req,
    res,
    next
) {
    try {
        const token = req.cookies?.[COOKIE_NAME];

        if (token) {
            await revokeSession(token);
        }

        res.clearCookie(
            COOKIE_NAME,
            cookieOptions()
        );

        return res.status(200).json({
            success: true,
            message: "Logged out successfully"
        });

    } catch (error) {
        next(error);
    }
}