
const net = require("node:net");

// Common URL-shortening services
const SHORTENERS = [
    "bit.ly",
    "tinyurl.com",
    "t.co",
    "goo.gl",
    "ow.ly",
    "is.gd",
    "buff.ly",
    "cutt.ly"
];

// Words sometimes found in suspicious URLs
const SUSPICIOUS_KEYWORDS = [
    "login",
    "verify",
    "password",
    "account",
    "update",
    "secure",
    "free-gift"
];

/**
 * Analyze a URL using predefined phishing indicators.
 * This function does not visit or open the submitted URL.
 */
function analyzeUrl(input) {
    // Check empty input
    if (typeof input !== "string" || input.trim() === "") {
        return {
            valid: false,
            classification: "Invalid",
            riskScore: 0,
            indicators: [],
            explanations: [],
            error: "Please enter a URL."
        };
    }

    const submittedUrl = input.trim();

    let parsedUrl;

    // Validate URL format
    try {
        parsedUrl = new URL(submittedUrl);
    } catch {
        return {
            valid: false,
            classification: "Invalid",
            riskScore: 0,
            indicators: [],
            explanations: [],
            error: "Invalid URL format. Include https:// or http://."
        };
    }

    // Allow only HTTP and HTTPS
    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        return {
            valid: false,
            classification: "Invalid",
            riskScore: 0,
            indicators: [],
            explanations: [],
            error: "Only HTTP and HTTPS URLs are supported."
        };
    }

    if (!parsedUrl.hostname) {
        return {
            valid: false,
            classification: "Invalid",
            riskScore: 0,
            indicators: [],
            explanations: [],
            error: "The URL must contain a hostname."
        };
    }

    let riskScore = 0;
    const indicators = [];
    const explanations = [];

    // Helper for adding detection results
    function addIndicator(name, points, explanation) {
        riskScore += points;
        indicators.push(name);
        explanations.push(explanation);
    }

    const hostname = parsedUrl.hostname.toLowerCase();
    const fullUrl = submittedUrl.toLowerCase();

    // Rule 1: Check HTTPS
    if (parsedUrl.protocol === "http:") {
        addIndicator(
            "No HTTPS",
            10,
            "The URL uses HTTP instead of HTTPS, so the connection is not protected by HTTPS."
        );
    }

    // Rule 2: Check suspicious keywords
    const foundKeywords = SUSPICIOUS_KEYWORDS.filter(keyword =>
        `${hostname}${parsedUrl.pathname}`.includes(keyword)
    );

    if (foundKeywords.length > 0) {
        addIndicator(
            "Suspicious keywords",
            Math.min(foundKeywords.length * 8, 16),
            `The URL contains potentially suspicious words: ${foundKeywords.join(", ")}.`
        );
    }

    // Rule 3: Check whether the hostname is an IP address
    if (net.isIP(hostname)) {
        addIndicator(
            "IP address hostname",
            25,
            "The website uses an IP address instead of a normal domain name."
        );
    }

    // Rule 4: Check URL length
    if (submittedUrl.length > 120) {
        addIndicator(
            "Unusually long URL",
            10,
            "The URL is unusually long and may be hiding suspicious information."
        );
    }

    // Rule 5: Check excessive subdomains
    if (!net.isIP(hostname)) {
        const labels = hostname.split(".");
        const subdomainCount = Math.max(0, labels.length - 2);

        if (subdomainCount > 3) {
            addIndicator(
                "Excessive subdomains",
                10,
                `The hostname contains ${subdomainCount} subdomains.`
            );
        }
    }

    // Rule 6: Check suspicious @ symbol
    if (fullUrl.includes("@")) {
        addIndicator(
            "Suspicious @ symbol",
            25,
            "The URL contains an @ symbol, which can be used to disguise the real destination."
        );
    }

    // Rule 7: Check known URL shorteners
    if (SHORTENERS.includes(hostname)) {
        addIndicator(
            "URL shortener",
            20,
            "The URL uses a shortening service that hides the final destination."
        );
    }

    // Limit the score to 100
    riskScore = Math.min(riskScore, 100);

    // Determine classification
    const classification =
        riskScore >= 35 ? "Suspicious" : "Safe-looking";

    if (indicators.length === 0) {
        explanations.push(
            "No suspicious indicators were detected by the current rules."
        );
    }

    return {
        valid: true,
        url: submittedUrl,
        classification,
        riskScore,
        indicators,
        explanations,
        scannedAt: new Date().toISOString()
    };
}

module.exports = { analyzeUrl };
