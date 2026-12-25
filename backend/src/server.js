import "dotenv/config";
import app from "./app.js";

const PORT = Number(process.env.PORT) || 5000;

const server = app.listen(PORT, "127.0.0.1", () => {
  console.log("=================================");
  console.log("       STAY HUB BACKEND");
  console.log("=================================");
  console.log(`Server: http://localhost:${PORT}`);
  console.log(`Health: http://localhost:${PORT}/api/health`);
  console.log("=================================");
});

server.on("error", (error) => {
  console.error("Server startup failed:", error.message);
  process.exitCode = 1;
});
