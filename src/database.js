
const Database = require("better-sqlite3");
const path = require("node:path");
const fs = require("node:fs");

// Store the database in the project data folder
const dataDirectory = path.join(__dirname, "..", "data");

if (!fs.existsSync(dataDirectory)) {
    fs.mkdirSync(dataDirectory, { recursive: true });
}

const databasePath = process.env.TRUTHGUARD_DB_PATH ||
    path.join(dataDirectory, "truthguard.db");

// Open or create the SQLite database
const db = new Database(databasePath);

// Enable foreign key support and improve reliability
db.pragma("foreign_keys = ON");
db.pragma("journal_mode = WAL");

// Create scans table
db.exec(`
    CREATE TABLE IF NOT EXISTS scans (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        url TEXT NOT NULL,
        classification TEXT NOT NULL,
        risk_score INTEGER NOT NULL,
        detected_indicators TEXT NOT NULL,
        explanations TEXT NOT NULL,
        scanned_at TEXT NOT NULL
    )
`);

// Save a scan result
function saveScan(result) {
    const statement = db.prepare(`
        INSERT INTO scans (
            url,
            classification,
            risk_score,
            detected_indicators,
            explanations,
            scanned_at
        )
        VALUES (?, ?, ?, ?, ?, ?)
    `);

    const scan = statement.run(
        result.url,
        result.classification,
        result.riskScore,
        JSON.stringify(result.indicators),
        JSON.stringify(result.explanations),
        result.scannedAt
    );

    return getScanById(scan.lastInsertRowid);
}

// Get one scan by ID
function getScanById(id) {
    const statement = db.prepare(`
        SELECT * FROM scans WHERE id = ?
    `);

    return formatScan(statement.get(id));
}

// Get all scans, newest first
function getAllScans(limit = 50) {
    const statement = db.prepare(`
        SELECT * FROM scans
        ORDER BY id DESC
        LIMIT ?
    `);

    return statement.all(limit).map(formatScan);
}

// Get dashboard statistics
function getStats() {
    const total = db.prepare(`
        SELECT COUNT(*) AS total FROM scans
    `).get().total;

    const suspicious = db.prepare(`
        SELECT COUNT(*) AS total
        FROM scans
        WHERE classification = 'Suspicious'
    `).get().total;

    const safeLooking = db.prepare(`
        SELECT COUNT(*) AS total
        FROM scans
        WHERE classification = 'Safe-looking'
    `).get().total;

    return {
        totalScans: total,
        suspiciousScans: suspicious,
        safeLookingScans: safeLooking
    };
}

// Convert stored JSON strings into JavaScript arrays
function formatScan(scan) {
    if (!scan) return null;

    return {
        id: scan.id,
        url: scan.url,
        classification: scan.classification,
        riskScore: scan.risk_score,
        indicators: JSON.parse(scan.detected_indicators),
        explanations: JSON.parse(scan.explanations),
        scannedAt: scan.scanned_at
    };
}

module.exports = {
    db,
    saveScan,
    getScanById,
    getAllScans,
    getStats
};
