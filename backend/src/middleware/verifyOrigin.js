export function verifyOrigin(req, res, next) {
    const origin = req.get("origin");
    const allowedOrigins = (
        process.env.FRONTEND_URL ||
        "http://localhost:5173"
    )
        .split(",")
        .map(value => value.trim())
        .filter(Boolean);

    if (!origin || !allowedOrigins.includes(origin)) {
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