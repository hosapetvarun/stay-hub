import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import healthRoutes from "./routes/healthRoutes.js";
import propertyRoutes from "./routes/propertyRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import sessionRoutes from "./routes/sessionRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import wishlistRoutes from "./routes/wishlistRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import hostRoutes from "./routes/hostRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";

const app = express();

app.disable("x-powered-by");

app.use(
  helmet({
    strictTransportSecurity:
      process.env.NODE_ENV === "production"
        ? undefined
        : false
  })
);

const LOCAL_DEV_ORIGINS = [
  "http://localhost:5173",
  "http://127.0.0.1:5173"
];

function normalizeOrigin(value) {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim().replace(/\/+$/, "");

  if (!trimmed || trimmed === "*") {
    return null;
  }

  try {
    const parsed = new URL(trimmed);

    if (
      (parsed.protocol !== "http:" && parsed.protocol !== "https:") ||
      parsed.username ||
      parsed.password ||
      parsed.pathname !== "/" ||
      parsed.search ||
      parsed.hash
    ) {
      return null;
    }

    return parsed.origin;
  } catch {
    return null;
  }
}

function getAllowedOrigins() {
  const configuredOrigins = (process.env.FRONTEND_URL || "")
    .split(",")
    .map(normalizeOrigin)
    .filter(Boolean);

  if (process.env.NODE_ENV === "production") {
    return new Set(configuredOrigins);
  }

  return new Set([
    ...LOCAL_DEV_ORIGINS,
    ...configuredOrigins
  ]);
}

function corsOptionsDelegate(req, callback) {
  const requestOrigin = req.get("origin");

  if (!requestOrigin) {
    return callback(null, {
      origin: false,
      credentials: false
    });
  }

  const normalizedRequestOrigin = normalizeOrigin(requestOrigin);
  const allowedOrigins = getAllowedOrigins();

  if (
    normalizedRequestOrigin &&
    normalizedRequestOrigin === requestOrigin &&
    allowedOrigins.has(normalizedRequestOrigin)
  ) {
    return callback(null, {
      origin: normalizedRequestOrigin,
      credentials: true
    });
  }

  const error = new Error("Request origin not allowed");
  error.code = "CORS_ORIGIN_NOT_ALLOWED";
  error.statusCode = 403;

  return callback(error);
}

app.use(cors(corsOptionsDelegate));

app.use(
  express.json({
    limit: "1mb"
  })
);

app.use(cookieParser());

app.get("/", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "Welcome to STAY HUB API"
  });
});

app.use("/api/health", healthRoutes);
app.use("/api/properties", propertyRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/session", sessionRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/wishlists", wishlistRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/host", hostRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/notifications", notificationRoutes);

app.use((req, res) => {
  res.status(404).json({
    status: "error",
    message: "API endpoint not found"
  });
});

app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  if (err?.code === "CORS_ORIGIN_NOT_ALLOWED") {
    res.vary("Origin");

    return res.status(403).json({
      success: false,
      message: "Request origin not allowed"
    });
  }

  console.error(err);

  if (err?.code === "ER_NO_SUCH_TABLE") {
    return res.status(503).json({
      success: false,
      message:
        "This integration is unavailable until the database migration is applied"
    });
  }

  return res.status(500).json({
    status: "error",
    message: "Internal server error"
  });
});

export default app;
