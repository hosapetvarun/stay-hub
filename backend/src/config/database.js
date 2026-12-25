import fs from "node:fs";
import path from "node:path";

import mysql from "mysql2/promise";

const requiredVariables = [
    "DB_HOST",
    "DB_USER",
    "DB_PASSWORD",
    "DB_NAME",
    "DB_SSL_CA_PATH"
];

for (const variable of requiredVariables) {
    if (!process.env[variable]) {
        throw new Error(
            `Missing database configuration: ${variable}`
        );
    }
}

const caPath = path.resolve(
    process.cwd(),
    process.env.DB_SSL_CA_PATH
);

if (!fs.existsSync(caPath)) {
    throw new Error(
        `MySQL CA certificate not found: ${caPath}`
    );
}

const caCertificate = fs.readFileSync(
    caPath,
    "utf8"
);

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

export async function testDatabaseConnection() {
    const connection = await pool.getConnection();

    try {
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

    } finally {
        connection.release();
    }
}

export default pool;