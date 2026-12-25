import "dotenv/config";
import app from "./app.js";
import { testDatabaseConnection } from "./config/database.js";

const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        console.log("Checking MySQL connection...");

        await testDatabaseConnection();

        console.log("MySQL verification successful.");

        const server = app.listen(PORT, "0.0.0.0", () => {
            console.log("=================================");
            console.log("       STAY HUB BACKEND");
            console.log("=================================");
            console.log(`Port: ${PORT}`);
            console.log("Health: /api/health");
            console.log("Database: Connected");
            console.log("=================================");
        });

        server.on("error", (error) => {
            console.error("Server startup failed:", error.message);
            process.exit(1);
        });

    } catch (error) {
        console.error("STAY HUB startup failed:", error.message);
        process.exit(1);
    }
}

startServer();