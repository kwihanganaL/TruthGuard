
const test = require("node:test");
const assert = require("node:assert/strict");

const { analyzeUrl } = require("../src/urlChecker");

// Test 1: Normal HTTPS URL
test("Should classify a normal HTTPS URL as Safe-looking", () => {
    const result = analyzeUrl("https://example.com");

    assert.equal(result.valid, true);
    assert.equal(result.classification, "Safe-looking");
    assert.equal(result.riskScore, 0);
});

// Test 2: HTTP URL
test("Should detect a URL without HTTPS", () => {
    const result = analyzeUrl("http://example.com");

    assert.equal(result.valid, true);
    assert.ok(result.indicators.includes("No HTTPS"));
    assert.equal(result.riskScore, 10);
});

// Test 3: Suspicious keywords
test("Should detect suspicious keywords", () => {
    const result = analyzeUrl(
        "https://example.com/login/verify"
    );

    assert.ok(result.indicators.includes("Suspicious keywords"));
    assert.equal(result.riskScore, 16);
});

// Test 4: IP address hostname
test("Should detect an IP address hostname", () => {
    const result = analyzeUrl("https://192.168.1.10");

    assert.ok(result.indicators.includes("IP address hostname"));
    assert.equal(result.riskScore, 25);
});

// Test 5: Long URL
test("Should detect an unusually long URL", () => {
    const longUrl =
        "https://example.com/" + "a".repeat(130);

    const result = analyzeUrl(longUrl);

    assert.ok(result.indicators.includes("Unusually long URL"));
});

// Test 6: Excessive subdomains
test("Should detect excessive subdomains", () => {
    const result = analyzeUrl(
        "https://one.two.three.four.five.example.com"
    );

    assert.ok(result.indicators.includes("Excessive subdomains"));
});

// Test 7: Suspicious @ symbol
test("Should detect an @ symbol in a URL", () => {
    const result = analyzeUrl(
        "https://example.com@evil.com"
    );

    assert.ok(result.indicators.includes("Suspicious @ symbol"));
});

// Test 8: URL shortener
test("Should detect a known URL shortener", () => {
    const result = analyzeUrl("https://bit.ly/abc123");

    assert.ok(result.indicators.includes("URL shortener"));
});

// Test 9: Invalid URL
test("Should reject an invalid URL", () => {
    const result = analyzeUrl("not-a-url");

    assert.equal(result.valid, false);
    assert.equal(result.classification, "Invalid");
});

// Test 10: Empty input
test("Should reject empty input", () => {
    const result = analyzeUrl("");

    assert.equal(result.valid, false);
    assert.equal(result.classification, "Invalid");
});

// Test 11: Unsupported protocol
test("Should reject unsupported protocols", () => {
    const result = analyzeUrl("ftp://example.com");

    assert.equal(result.valid, false);
    assert.equal(result.classification, "Invalid");
});

// Test 12: Risk score must not exceed 100
test("Risk score should never exceed 100", () => {
    const result = analyzeUrl(
        "http://192.168.1.10/login/verify@" +
        "one.two.three.four.five.example.com/" +
        "a".repeat(200)
    );

    assert.ok(result.riskScore <= 100);
    assert.ok(result.riskScore >= 0);
});
