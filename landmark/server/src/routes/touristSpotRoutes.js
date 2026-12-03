
const express = require("express");
const router = express.Router();
const db = require("../db");

// GET all tourist spots
router.get("/", async (req, res) => {
    try {
        const [rows] = await db.execute(
            "SELECT * FROM tourist_spots ORDER BY id DESC"
        );

        res.status(200).json({
            success: true,
            count: rows.length,
            data: rows
        });

    } catch (error) {
        console.error("Get tourist spots error:", error.message);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// GET one tourist spot by ID
router.get("/:id", async (req, res) => {
    try {
        const [rows] = await db.execute(
            "SELECT * FROM tourist_spots WHERE id = ?",
            [req.params.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Tourist spot not found."
            });
        }

        res.status(200).json({
            success: true,
            data: rows[0]
        });

    } catch (error) {
        console.error("Get tourist spot error:", error.message);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;
