#!/bin/bash

# Setup script for art-gen-mcp - run this once before using the plugin

source_directory="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$source_directory/../"

if ! command -v uv &>/dev/null; then
    echo "Error: uv is required but not installed." >&2
    echo "Install it: https://docs.astral.sh/uv/getting-started/installation/" >&2
    exit 1
fi

echo "Setting up art-gen-mcp..."

# The replicate package uses Pydantic V1 compatibility, which is broken on
# Python 3.14+. Find a compatible Python (3.10-3.13).
find_python() {
    for candidate in python3.13 python3.12 python3.11 python3.10; do
        if command -v "$candidate" &>/dev/null; then
            echo "$candidate"
            return
        fi
    done

    # Check uv-managed Pythons
    local uv_python
    uv_python=$(uv python find '>=3.10,<3.14' 2>/dev/null)
    if [ -n "$uv_python" ]; then
        echo "$uv_python"
        return
    fi

    # No compatible Python found, install one
    echo "No compatible Python found. Installing Python 3.13 via uv..." >&2
    uv python install 3.13 >&2
    uv_python=$(uv python find '>=3.10,<3.14' 2>/dev/null)
    if [ -n "$uv_python" ]; then
        echo "$uv_python"
        return
    fi
}

PYTHON=$(find_python)

if [ -z "$PYTHON" ] || ! command -v "$PYTHON" &>/dev/null; then
    echo "Error: Could not find or install a compatible Python (3.10-3.13)." >&2
    exit 1
fi

PYTHON_VERSION=$("$PYTHON" -c "import sys; print(f'{sys.version_info.major}.{sys.version_info.minor}')")
major=$(echo "$PYTHON_VERSION" | cut -d. -f1)
minor=$(echo "$PYTHON_VERSION" | cut -d. -f2)

if [ "$major" -ne 3 ] || [ "$minor" -lt 10 ] || [ "$minor" -ge 14 ]; then
    echo "Error: Python $PYTHON_VERSION is not supported (requires 3.10-3.13)." >&2
    echo "Install a compatible version: uv python install 3.13" >&2
    exit 1
fi

echo "Using Python: $PYTHON ($PYTHON_VERSION)"

if [ ! -d venv ]; then
    echo "Creating virtual environment..."
    "$PYTHON" -m venv venv
fi

echo "Upgrading pip..."
venv/bin/pip install --upgrade pip

echo "Installing art-gen-mcp..."
venv/bin/pip install -e .

echo ""
echo "Note: Local GPU generation requires additional dependencies."
echo "To enable, run: venv/bin/pip install -e '.[local]'"

if venv/bin/python -c "import art_gen_mcp" 2>/dev/null; then
    echo "Setup complete!"
else
    echo "Error: Installation failed. Check the output above for errors." >&2
    exit 1
fi
