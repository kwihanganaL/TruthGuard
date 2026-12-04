
const express = require("express");
const { analyzeUrl } = require("../urlChecker");
const { saveScan } = require("../database");

const router = express.Router();

// POST /api/scan
router.post("/scan", (req, res) => {
    try {
        const { url } = req.body;

        // Validate request
        if (typeof url !== "string" || !url.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid URL."
            });
        }

        // Analyze submitted URL
        const result = analyzeUrl(url);

        // Do not save invalid URLs
        if (!result.valid) {
            return res.status(400).json({
                success: false,
                message: result.error,
                result
            });
        }

        // Save valid scan in SQLite
        const savedScan = saveScan(result);

        return res.status(201).json({
            success: true,
            message: "URL scanned successfully.",
            data: savedScan
        });

    } catch (error) {
        console.error("Scan error:", error.message);

        return res.status(500).json({
            success: false,
            message: "An error occurred while scanning the URL."
        });
    }
});

module.exports = router;
