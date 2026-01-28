#!/bin/bash

# Setup script for art-gen-mcp - run this once before using the plugin

source_directory="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$source_directory/../"

echo "Setting up art-gen-mcp..."

if [ ! -d venv ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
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
