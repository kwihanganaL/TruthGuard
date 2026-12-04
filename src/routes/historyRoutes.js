
const express = require("express");

const {
    getAllScans,
    getScanById,
    getStats
} = require("../database");

const router = express.Router();

// GET /api/history
router.get("/history", (req, res) => {
    try {
        const scans = getAllScans(50);

        res.json({
            success: true,
            total: scans.length,
            data: scans
        });
    } catch (error) {
        console.error("History error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve scan history."
        });
    }
});

// GET /api/history/:id
router.get("/history/:id", (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id < 1) {
        return res.status(400).json({
            success: false,
            message: "Invalid scan ID."
        });
    }

    const scan = getScanById(id);

    if (!scan) {
        return res.status(404).json({
            success: false,
            message: "Scan not found."
        });
    }

    res.json({
        success: true,
        data: scan
    });
});

// GET /api/stats
router.get("/stats", (req, res) => {
    try {
        res.json({
            success: true,
            data: getStats()
        });
    } catch (error) {
        console.error("Statistics error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve statistics."
        });
    }
});

module.exports = router;
