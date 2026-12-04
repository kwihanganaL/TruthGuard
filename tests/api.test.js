
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const testDataDirectory = fs.mkdtempSync(
    path.join(os.tmpdir(), "truthguard-api-test-")
);
process.env.TRUTHGUARD_DB_PATH = path.join(testDataDirectory, "test.db");

const app = require("../src/server");
const { db } = require("../src/database");

const server = app.listen(0, "127.0.0.1");

const baseUrl = () =>
    `http://127.0.0.1:${server.address().port}`;

// Close the test server when testing finishes
test.after(() => {
    server.close();
    db.close();
    fs.rmSync(testDataDirectory, { recursive: true, force: true });
});

// Test 1: Health endpoint
test("GET /api/health should return healthy status", async () => {
    const response = await fetch(`${baseUrl()}/api/health`);
    const data = await response.json();

    assert.equal(response.status, 200);
    assert.equal(data.status, "healthy");
});

// Test 2: Scan a normal URL
test("POST /api/scan should save a normal URL", async () => {
    const response = await fetch(`${baseUrl()}/api/scan`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            url: "https://example.com"
        })
    });

    const data = await response.json();

    assert.equal(response.status, 201);
    assert.equal(data.success, true);
    assert.equal(data.data.classification, "Safe-looking");
});

// Test 3: Scan a suspicious URL
test("POST /api/scan should detect suspicious URLs", async () => {
    const response = await fetch(`${baseUrl()}/api/scan`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            url: "http://192.168.1.10/login/verify"
        })
    });

    const data = await response.json();

    assert.equal(response.status, 201);
    assert.equal(data.data.classification, "Suspicious");
    assert.equal(data.data.riskScore, 51);
});

// Test 4: Reject missing URL
test("POST /api/scan should reject missing URL", async () => {
    const response = await fetch(`${baseUrl()}/api/scan`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({})
    });

    assert.equal(response.status, 400);
});

// Test 5: Reject invalid URL
test("POST /api/scan should reject invalid URLs", async () => {
    const response = await fetch(`${baseUrl()}/api/scan`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            url: "not-a-url"
        })
    });

    assert.equal(response.status, 400);
});

// Test 6: Get scan history
test("GET /api/history should return saved scans", async () => {
    const response = await fetch(`${baseUrl()}/api/history`);
    const data = await response.json();

    assert.equal(response.status, 200);
    assert.equal(data.success, true);
    assert.ok(data.total >= 2);
});

// Test 7: Get dashboard statistics
test("GET /api/stats should return statistics", async () => {
    const response = await fetch(`${baseUrl()}/api/stats`);
    const data = await response.json();

    assert.equal(response.status, 200);
    assert.equal(data.success, true);
    assert.ok(data.data.totalScans >= 2);
});

// Test 8: Get a scan by ID
test("GET /api/history/:id should return a saved scan", async () => {
    const response = await fetch(`${baseUrl()}/api/history/1`);
    const data = await response.json();

    assert.equal(response.status, 200);
    assert.equal(data.data.id, 1);
});

// Test 9: Return 404 for unknown scan
test("GET /api/history/:id should return 404 for unknown ID", async () => {
    const response = await fetch(
        `${baseUrl()}/api/history/999999`
    );

    assert.equal(response.status, 404);
});
