import crypto from "node:crypto";

const COOKIE_NAME = "stayhub_session";

function generateCsrfToken(sessionToken) {
    const secret = process.env.JWT_SECRET;

    if (!secret || secret.length < 32) {
        throw new Error("CSRF secret is not configured");
    }

    return crypto
        .createHmac("sha256", secret)
        .update(`stayhub-csrf:${sessionToken}`)
        .digest("hex");
}

export function getCsrfToken(req, res) {
    const sessionToken = req.cookies?.[COOKIE_NAME];

    if (!sessionToken) {
        return res.status(401).json({
            success: false,
            message: "Authentication required"
        });
    }

    return res.status(200).json({
        success: true,
        data: {
            csrfToken: generateCsrfToken(sessionToken)
        }
    });
}

export function verifyCsrf(req, res, next) {
    const sessionToken = req.cookies?.[COOKIE_NAME];

    const providedToken = req.get("x-csrf-token");

    if (
        !sessionToken ||
        !providedToken ||
        !/^[a-f0-9]{64}$/.test(providedToken)
    ) {
        return res.status(403).json({
            success: false,
            message: "CSRF validation failed"
        });
    }

    const expectedToken = generateCsrfToken(sessionToken);

    const provided = Buffer.from(providedToken, "hex");
    const expected = Buffer.from(expectedToken, "hex");

    if (
        provided.length !== expected.length ||
        !crypto.timingSafeEqual(provided, expected)
    ) {
        return res.status(403).json({
            success: false,
            message: "Invalid CSRF token"
        });
    }

    next();
}