
#!/bin/bash

# ==========================================
# TRUTHGUARD AUTOMATED SETUP SCRIPT
# ==========================================

set -Eeuo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo "=========================================="
echo "       TRUTHGUARD SYSTEM SETUP"
echo "=========================================="

# 1. Check Node.js
echo ""
echo "[1/6] Checking Node.js..."

if ! command -v node >/dev/null 2>&1; then
    echo "ERROR: Node.js is not installed."
    exit 1
fi

node --version

# 2. Check npm
echo ""
echo "[2/6] Checking npm..."

if ! command -v npm >/dev/null 2>&1; then
    echo "ERROR: npm is not installed."
    exit 1
fi

npm --version

# 3. Check project directories
echo ""
echo "[3/6] Checking project directories..."

REQUIRED_DIRS=(
    "public"
    "src"
    "src/routes"
    "tests"
    "scripts"
    "k8s"
)

for directory in "${REQUIRED_DIRS[@]}"; do
    if [ ! -d "$PROJECT_DIR/$directory" ]; then
        echo "Creating missing directory: $directory"
        mkdir -p "$PROJECT_DIR/$directory"
    else
        echo "Found: $directory"
    fi
done

# 4. Create database directory
echo ""
echo "[4/6] Preparing database directory..."

mkdir -p "$PROJECT_DIR/data"

echo "Database directory is ready."

# 5. Install dependencies
echo ""
echo "[5/6] Installing project dependencies..."

cd "$PROJECT_DIR"

if [ ! -f package.json ]; then
    echo "ERROR: package.json was not found."
    exit 1
fi

npm install

# 6. Check application configuration
echo ""
echo "[6/6] Checking application files..."

REQUIRED_FILES=(
    "package.json"
    "src/server.js"
    "src/urlChecker.js"
    "src/database.js"
    "public/index.html"
    "public/style.css"
    "public/script.js"
)

for file in "${REQUIRED_FILES[@]}"; do
    if [ ! -f "$PROJECT_DIR/$file" ]; then
        echo "ERROR: Missing file: $file"
        exit 1
    fi
    echo "Found: $file"
done

echo ""
echo "=========================================="
echo " TRUTHGUARD SETUP COMPLETED SUCCESSFULLY"
echo "=========================================="
echo "Project directory: $PROJECT_DIR"
echo "Application port: 3000"
echo ""
echo "To start TruthGuard, run:"
echo "npm start"
echo ""
echo "To run automated tests, run:"
echo "npm test"
echo "=========================================="
