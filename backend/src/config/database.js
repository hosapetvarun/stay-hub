import fs from "node:fs";
import mysql from "mysql2/promise";

const requiredVariables = [
    "DB_HOST",
    "DB_USER",
    "DB_PASSWORD",
    "DB_NAME",
    "DB_SSL_CA_PATH"
];

// Validate required environment variables
for (const variable of requiredVariables) {
    if (!process.env[variable]) {
        throw new Error(
            `Missing database configuration: ${variable}`
        );
    }
}

// SSL certificate diagnostics
const caPath = process.env.DB_SSL_CA_PATH;

console.log("\n========== STAY HUB SSL DIAGNOSTICS ==========");
console.log("Environment:", process.env.NODE_ENV);
console.log("Working directory:", process.cwd());
console.log("Configured CA path:", caPath);

console.log(
    "Secret directory exists:",
    fs.existsSync("/etc/secrets")
);

if (fs.existsSync("/etc/secrets")) {
    console.log(
        "Secret directory contents:",
        fs.readdirSync("/etc/secrets")
    );
}

console.log(
    "CA certificate exists:",
    fs.existsSync(caPath)
);

console.log("==============================================\n");

// Verify certificate exists
if (!fs.existsSync(caPath)) {
    throw new Error(
        `MySQL CA certificate not found: ${caPath}`
    );
}

// Read certificate
const caCertificate = fs.readFileSync(caPath, "utf8");

if (!caCertificate.includes("-----BEGIN CERTIFICATE-----")) {
    throw new Error(
        "Invalid MySQL CA certificate format."
    );
}

console.log("MySQL CA certificate loaded successfully.");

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

        console.log(
            "STAY HUB MySQL connection successful!"
        );

        console.log(
            `Connected database: ${rows[0].databaseName}`
        );

        return true;

    } catch (error) {
        console.error(
            "STAY HUB MySQL connection failed:",
            error.message
        );

        throw error;

    } finally {
        if (connection) {
            connection.release();
        }
    }
}

export default pool;