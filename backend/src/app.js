import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import healthRoutes from "./routes/healthRoutes.js";
import propertyRoutes from "./routes/propertyRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import sessionRoutes from "./routes/sessionRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";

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

app.use(
  cors({
    origin:
      process.env.FRONTEND_URL ||
      "http://localhost:5173",

    credentials: true
  })
);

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

app.use((req, res) => {
  res.status(404).json({
    status: "error",
    message: "API endpoint not found"
  });
});

app.use((err, req, res, next) => {
  console.error(err);

  res.status(500).json({
    status: "error",
    message: "Internal server error"
  });
});

export default app;