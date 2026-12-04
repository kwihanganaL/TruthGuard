
// =====================================
// TRUTHGUARD - FRONTEND JAVASCRIPT
// =====================================

const API_URL = "/api";

// Get HTML elements
const scanForm = document.getElementById("scanForm");
const urlInput = document.getElementById("urlInput");
const scanButton = document.getElementById("scanButton");

const scanMessage = document.getElementById("scanMessage");
const resultSection = document.getElementById("resultSection");

const totalScans = document.getElementById("totalScans");
const suspiciousScans = document.getElementById("suspiciousScans");
const safeScans = document.getElementById("safeScans");

const historyTable = document.getElementById("historyTable");

// Display a message
function showMessage(message, type = "success") {
    scanMessage.textContent = message;

    scanMessage.className =
        type === "error" ? "message-error" : "message-success";
}

// Format date
function formatDate(date) {
    return new Date(date).toLocaleString();
}

// Create an HTML element containing safe text
function createTextElement(tag, text) {
    const element = document.createElement(tag);
    element.textContent = text;
    return element;
}

// =====================================
// 1. SCAN URL
// =====================================

scanForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    let url = urlInput.value.trim();

    if (!url) {
        showMessage("Please enter a website URL.", "error");
        urlInput.focus();
        return;
    }

    if (!/^https?:\/\//i.test(url)) {
        url = `https://${url}`;
        urlInput.value = url;
    }

    scanButton.disabled = true;
    scanButton.querySelector("span").textContent = "Scanning...";

    resultSection.hidden = true;
    scanMessage.textContent = "";

    try {
        const response = await fetch(`${API_URL}/scan`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ url })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "URL scan failed.");
        }

        displayResult(result.data);

        showMessage("URL scanned successfully.");

        // Refresh dashboard information
        await Promise.all([
            loadStats(),
            loadHistory()
        ]);

    } catch (error) {
        showMessage(error.message, "error");
    } finally {
        scanButton.disabled = false;
        scanButton.querySelector("span").textContent = "Scan URL";
    }
});

// =====================================
// 2. DISPLAY SCAN RESULTS
// =====================================

function displayResult(result) {
    resultSection.hidden = false;

    document.getElementById("resultUrl").textContent = result.url;

    document.getElementById("riskScore").textContent =
        `${result.riskScore}/100`;

    const badge = document.getElementById("classificationBadge");

    badge.textContent = result.classification;

    badge.className = "result-badge";

    if (result.classification === "Suspicious") {
        badge.classList.add("badge-suspicious");
    } else {
        badge.classList.add("badge-safe");
    }

    const progress = document.getElementById("riskProgress");

    progress.style.width = `${result.riskScore}%`;

    progress.classList.toggle(
        "high-risk",
        result.riskScore >= 35
    );

    // Display detected indicators
    const indicatorsList = document.getElementById("indicatorsList");

    indicatorsList.replaceChildren();

    if (result.indicators.length === 0) {
        indicatorsList.appendChild(
            createTextElement("li", "No suspicious indicators detected.")
        );
    } else {
        result.indicators.forEach(indicator => {
            indicatorsList.appendChild(
                createTextElement("li", indicator)
            );
        });
    }

    // Display explanations
    const explanationsList =
        document.getElementById("explanationsList");

    explanationsList.replaceChildren();

    result.explanations.forEach(explanation => {
        explanationsList.appendChild(
            createTextElement("li", explanation)
        );
    });

    document.getElementById("scanDate").textContent =
        `Scanned on: ${formatDate(result.scannedAt)}`;

    resultSection.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });
}

// =====================================
// 3. LOAD DASHBOARD STATISTICS
// =====================================

async function loadStats() {
    try {
        const response = await fetch(`${API_URL}/stats`);

        if (!response.ok) {
            throw new Error("Unable to load statistics.");
        }

        const result = await response.json();

        totalScans.textContent = result.data.totalScans;
        suspiciousScans.textContent = result.data.suspiciousScans;
        safeScans.textContent = result.data.safeLookingScans;

    } catch (error) {
        console.error("Statistics error:", error.message);
    }
}

// =====================================
// 4. LOAD SCAN HISTORY
// =====================================

async function loadHistory() {
    try {
        const response = await fetch(`${API_URL}/history`);

        if (!response.ok) {
            throw new Error("Unable to load scan history.");
        }

        const result = await response.json();

        historyTable.replaceChildren();

        if (result.data.length === 0) {
            const row = document.createElement("tr");
            const cell = createTextElement(
                "td",
                "No scans have been performed yet."
            );

            cell.colSpan = 5;
            cell.className = "text-center text-muted";

            row.appendChild(cell);
            historyTable.appendChild(row);

            return;
        }

        result.data.forEach(scan => {
            const row = document.createElement("tr");

            const idCell = createTextElement("td", scan.id);

            const urlCell = createTextElement("td", scan.url);
            urlCell.className = "table-url";

            const classificationCell = document.createElement("td");

            const badge = createTextElement(
                "span",
                scan.classification
            );

            badge.className = "history-badge";

            badge.classList.add(
                scan.classification === "Suspicious"
                    ? "badge-suspicious"
                    : "badge-safe"
            );

            classificationCell.appendChild(badge);

            const scoreCell = createTextElement(
                "td",
                `${scan.riskScore}/100`
            );

            const dateCell = createTextElement(
                "td",
                formatDate(scan.scannedAt)
            );

            row.append(
                idCell,
                urlCell,
                classificationCell,
                scoreCell,
                dateCell
            );

            historyTable.appendChild(row);
        });

    } catch (error) {
        console.error("History error:", error.message);

        historyTable.replaceChildren();

        const row = document.createElement("tr");
        const cell = createTextElement(
            "td",
            "Unable to load scan history."
        );

        cell.colSpan = 5;
        cell.className = "text-center text-danger";

        row.appendChild(cell);
        historyTable.appendChild(row);
    }
}

// =====================================
// 5. INITIALIZE DASHBOARD
// =====================================

async function initializeDashboard() {
    await Promise.all([
        loadStats(),
        loadHistory()
    ]);

    console.log("TruthGuard dashboard initialized.");
}

initializeDashboard();
