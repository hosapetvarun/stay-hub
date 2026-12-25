import "dotenv/config";
import app from "./app.js";

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, "0.0.0.0", () => {
    console.log("=================================");
    console.log("       STAY HUB BACKEND");
    console.log("=================================");
    console.log(`Port: ${PORT}`);
    console.log(`Health: /api/health`);
    console.log("=================================");
});

server.on("error", (error) => {
    console.error("Server startup failed:", error.message);
    process.exit(1);
});