export function verifyOrigin(req, res, next) {
    const allowedOrigin =
        process.env.FRONTEND_URL ||
        "http://localhost:5173";

    const origin = req.get("origin");

    if (!origin || origin !== allowedOrigin) {
        return res.status(403).json({
            success: false,
            message: "Request origin not allowed"
        });
    }

    if (
        req.method !== "DELETE" &&
        !req.is("application/json")
    ) {
        return res.status(415).json({
            success: false,
            message: "JSON content type required"
        });
    }

    next();
}