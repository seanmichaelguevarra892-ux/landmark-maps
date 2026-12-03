
const express = require("express");
const router = express.Router();
const db = require("../db");

// GET all barangays
router.get("/", async (req, res) => {
    try {
        const [rows] = await db.execute(
            "SELECT * FROM barangays ORDER BY name ASC"
        );

        res.status(200).json({
            success: true,
            count: rows.length,
            data: rows
        });

    } catch (error) {
        console.error("Get barangays error:", error.message);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// GET one barangay by ID
router.get("/:id", async (req, res) => {
    try {
        const [rows] = await db.execute(
            "SELECT * FROM barangays WHERE id = ?",
            [req.params.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Barangay not found."
            });
        }

        res.status(200).json({
            success: true,
            data: rows[0]
        });

    } catch (error) {
        console.error("Get barangay error:", error.message);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;
