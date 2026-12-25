import {
    findActiveSession
} from "../models/sessionModel.js";

export async function requireSession(
    req,
    res,
    next
) {
    try {
        const token = req.cookies?.stayhub_session;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        const session = await findActiveSession(token);

        if (!session) {
            return res.status(401).json({
                success: false,
                message: "Session expired or invalid"
            });
        }

        req.user = {
            id: session.user_id,
            full_name: session.full_name,
            email: session.email,
            role: session.role
        };

        next();

    } catch (error) {
        next(error);
    }
}
