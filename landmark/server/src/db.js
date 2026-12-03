
const mysql = require("mysql2/promise");
require("dotenv").config();

const db = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "landmark_db",
    port: Number(process.env.DB_PORT) || 3306,

    // Cloud databases (for example TiDB Cloud) require an encrypted connection
    ssl:
        process.env.DB_SSL === "true"
            ? { minVersion: "TLSv1.2", rejectUnauthorized: true }
            : undefined,

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

module.exports = db;
