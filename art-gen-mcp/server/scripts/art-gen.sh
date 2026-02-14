#!/bin/bash

# Capture the directory where the script was invoked from
invoke_directory="$(pwd)"

source_directory="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

cd "$source_directory/../"

# Verify venv and all dependencies are importable. The replicate package
# breaks on Python 3.14+ (Pydantic V1 incompatibility), so checking
# art_gen_mcp alone isn't enough: it imports fine while replicate crashes.
if [ ! -d venv ] || ! venv/bin/python -c "import art_gen_mcp; import replicate" 2>/dev/null; then
    echo "Error: art-gen-mcp not installed or dependencies broken." >&2
    echo "  Run: bash $source_directory/setup.sh" >&2
    exit 1
fi

if [ -f $invoke_directory/.env ]; then
    source $invoke_directory/.env
    export ART_INVOKE_DIR="$invoke_directory"
    venv/bin/python -m art_gen_mcp.server
elif [ -f $invoke_directory/.env.op ]; then
    op run --env-file=$invoke_directory/.env.op -- env ART_INVOKE_DIR="$invoke_directory" venv/bin/python -m art_gen_mcp.server
elif [ -f "$HOME/.dotfiles/.env" ]; then
    source "$HOME/.dotfiles/.env"
    export ART_INVOKE_DIR="$invoke_directory"
    venv/bin/python -m art_gen_mcp.server
else
    echo "Error: No .env or .env.op file found in '$invoke_directory' directory." >&2
    exit 1
fi
