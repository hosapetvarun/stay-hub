import fs from "node:fs";
import mysql from "mysql2/promise";

const requiredVariables = [
    "DB_HOST",
    "DB_USER",
    "DB_PASSWORD",
    "DB_NAME",
    "DB_SSL_CA_PATH"
];

// Validate environment variables
for (const variable of requiredVariables) {
    if (!process.env[variable]) {
        throw new Error(`Missing database configuration: ${variable}`);
    }
}

const caPath = process.env.DB_SSL_CA_PATH;

console.log("\n========== STAY HUB SSL DIAGNOSTICS ==========");
console.log("Environment:", process.env.NODE_ENV);
console.log("Working directory:", process.cwd());
console.log("Configured CA path:", caPath);

const secretDir = "/etc/secrets";

console.log("Secret directory exists:", fs.existsSync(secretDir));

if (fs.existsSync(secretDir)) {
    console.log("Secret directory contents:", fs.readdirSync(secretDir));
}

// Inspect certificate file
try {
    const fileInfo = fs.lstatSync(caPath);

    console.log("Certificate file information:", fileInfo);
    console.log("Is symbolic link:", fileInfo.isSymbolicLink());

    if (fileInfo.isSymbolicLink()) {
        console.log("Symbolic link target:", fs.readlinkSync(caPath));
    }

} catch (error) {
    console.error("Certificate inspection error:", error.message);
}

// Read certificate
let caCertificate;

try {
    caCertificate = fs.readFileSync(caPath, "utf8");

    if (!caCertificate.includes("-----BEGIN CERTIFICATE-----")) {
        throw new Error("Invalid PEM certificate format");
    }

    console.log("Certificate successfully loaded.");
    console.log("Certificate size:", caCertificate.length, "bytes");

} catch (error) {
    console.error("Certificate read error:", error.message);

    throw new Error(
        `Unable to load MySQL CA certificate from ${caPath}: ${error.message}`
    );
}

console.log("==============================================\n");

// Create MySQL connection pool
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    ssl: {
        ca: caCertificate,
        rejectUnauthorized: true
    },

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    decimalNumbers: true
});

// Test database connection
export async function testDatabaseConnection() {
    let connection;

    try {
        connection = await pool.getConnection();

        await connection.ping();

        const [rows] = await connection.execute(
            "SELECT DATABASE() AS databaseName"
        );

        console.log("STAY HUB MySQL connection successful!");
        console.log(`Connected database: ${rows[0].databaseName}`);

        return true;

    } catch (error) {
        console.error("MySQL connection failed:", error.message);
        throw error;

    } finally {
        if (connection) {
            connection.release();
        }
    }
}

export default pool;