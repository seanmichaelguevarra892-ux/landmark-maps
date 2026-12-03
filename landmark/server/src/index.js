
require("dotenv").config();

const express = require("express");
const path = require("path");
const cors = require("cors");
const db = require("./db");

const touristSpotRoutes = require("./routes/touristSpotRoutes");
const barangayRoutes = require("./routes/barangayRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// When hosted online, this one server also serves the built website (client/dist)
app.use(express.static(path.join(__dirname, "..", "..", "client", "dist")));

// Homepage / API Status Route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to Landmark Tourism API!",
        status: "Server is running successfully.",
        endpoints: {
            touristSpots: "/api/tourist-spots",
            barangays: "/api/barangays",
            database: "/api/test-db"
        }
    });
});

// Tourist Spots API
app.use("/api/tourist-spots", touristSpotRoutes);

// Barangays API
app.use("/api/barangays", barangayRoutes);

// Database Test Route
app.get("/api/test-db", async (req, res) => {
    try {
        const [rows] = await db.query("SELECT 1 AS result");

        res.status(200).json({
            success: true,
            message: "MySQL database connected successfully!",
            database: "landmark_db",
            result: rows[0].result
        });

    } catch (error) {
        console.error("Database connection error:", error.message);

        res.status(500).json({
            success: false,
            message: "MySQL database connection failed.",
            error: error.message
        });
    }
});

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
