
const express = require("express");
const helmet = require("helmet");
const path = require("node:path");

const scanRoutes = require("./routes/scanRoutes");
const historyRoutes = require("./routes/historyRoutes");

// Create Express application
const app = express();

const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());

// Parse JSON requests (maximum 10 KB)
app.use(express.json({ limit: "10kb" }));

// Serve frontend files
app.use(express.static(path.join(__dirname, "..", "public")));

// Health check endpoint
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "TruthGuard API is running.",
        status: "healthy",
        timestamp: new Date().toISOString()
    });
});

// Register API routes
app.use("/api", scanRoutes);
app.use("/api", historyRoutes);

// Handle unknown API routes
app.use("/api", (req, res) => {
    res.status(404).json({
        success: false,
        message: "API endpoint not found."
    });
});

// Handle invalid JSON and other errors
app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
        return res.status(400).json({
            success: false,
            message: "Invalid JSON request."
        });
    }

    console.error("Server error:", err.message);

    res.status(500).json({
        success: false,
        message: "Internal server error."
    });
});

// Start server
if (require.main === module) {
    app.listen(PORT, "0.0.0.0", () => {
        console.log("-----------------------------------");
        console.log("       TRUTHGUARD SERVER");
        console.log("-----------------------------------");
        console.log(`Server running on port ${PORT}`);
        console.log(`Local URL: http://localhost:${PORT}`);
        console.log(`Health: http://localhost:${PORT}/api/health`);
        console.log("-----------------------------------");
    });
}

module.exports = app;
