// Imports an exported .sql file into a MySQL-compatible database.
// Usage (from the server folder):
//   node scripts/importSchema.js ../database/schema.sql
// Connection settings come from .env or from variables set in the terminal.
require("dotenv").config();

const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");

const file =
    process.argv[2] || path.join(__dirname, "..", "..", "database", "schema.sql");

const fail = (message) => {
    console.error(message);
    process.exit(1);
};

(async () => {
    if (!fs.existsSync(file)) fail(`SQL file not found: ${file}`);

    const dbName = process.env.DB_NAME || "landmark_db";
    if (!/^[A-Za-z0-9_]+$/.test(dbName)) fail("DB_NAME has invalid characters.");

    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || "localhost",
        user: process.env.DB_USER || "root",
        password: process.env.DB_PASSWORD || "",
        port: Number(process.env.DB_PORT) || 3306,
        ssl:
            process.env.DB_SSL === "true"
                ? { minVersion: "TLSv1.2", rejectUnauthorized: true }
                : undefined,
        multipleStatements: true
    });

    try {
        try {
            await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
        } catch (error) {
            console.log(`Note: could not create "${dbName}" (${error.message}). Trying to use it anyway.`);
        }

        await connection.query(`USE \`${dbName}\``);
        await connection.query(fs.readFileSync(file, "utf8"));

        const [tables] = await connection.query("SHOW TABLES");
        console.log(`Import finished. Database "${dbName}" now has ${tables.length} table(s):`);

        for (const row of tables) {
            const table = Object.values(row)[0];
            const [[{ total }]] = await connection.query(
                `SELECT COUNT(*) AS total FROM \`${table}\``
            );
            console.log(`  - ${table}: ${total} row(s)`);
        }
    } catch (error) {
        console.error("Import failed:", error.message);
        process.exitCode = 1;
    } finally {
        await connection.end();
    }
})();
