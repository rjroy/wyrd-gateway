#!/bin/bash
# Validates the entrepreneur plugin structure

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR/.."

echo "Validating entrepreneur plugin..."

# Check required files exist
echo "Checking required files..."
required_files=(
    ".claude-plugin/plugin.json"
    "skills/prototype-renderer/SKILL.md"
    "skills/prototype-renderer/reference/aesthetic-vocabulary.md"
)

for file in "${required_files[@]}"; do
    if [[ ! -f "$file" ]]; then
        echo "ERROR: Missing required file: $file"
        exit 1
    fi
    echo "  ✓ $file exists"
done

# Validate plugin.json is valid JSON
echo "Validating plugin.json..."
if ! jq empty .claude-plugin/plugin.json 2>/dev/null; then
    echo "ERROR: plugin.json is not valid JSON"
    exit 1
fi
echo "  ✓ plugin.json is valid JSON"

# Check required fields in plugin.json
echo "Checking plugin.json required fields..."
name=$(jq -r '.name' .claude-plugin/plugin.json)
if [[ "$name" == "null" || -z "$name" ]]; then
    echo "ERROR: plugin.json missing 'name' field"
    exit 1
fi
echo "  ✓ plugin name: $name"

# Validate SKILL.md has frontmatter
echo "Validating SKILL.md frontmatter..."
if ! head -1 skills/prototype-renderer/SKILL.md | grep -q "^---$"; then
    echo "ERROR: SKILL.md missing frontmatter (should start with ---)"
    exit 1
fi

# Check frontmatter has description
if ! grep -q "^description:" skills/prototype-renderer/SKILL.md; then
    echo "ERROR: SKILL.md frontmatter missing 'description' field"
    exit 1
fi
echo "  ✓ SKILL.md has valid frontmatter with description"

echo ""
echo "All validations passed!"
