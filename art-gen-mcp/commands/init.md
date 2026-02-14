# Initialize art-gen-mcp

Run this command to set up the art-gen-mcp MCP server. This creates the Python virtual environment and installs dependencies.

## Instructions

Run the setup script at the plugin's installed location:

```bash
${CLAUDE_PLUGIN_ROOT}/server/scripts/setup.sh
```

After setup completes successfully, reload MCP servers with `/mcp` to connect to the art-gen server.

## Verification

After running `/mcp`, verify the server is connected by checking that these tools are available:
- `mcp__plugin_art-gen-mcp_art-gen__generate_image_replicate`
- `mcp__plugin_art-gen-mcp_art-gen__list_image_models_replicate`

## Prerequisites

- **uv** is required. Install from https://docs.astral.sh/uv/getting-started/installation/
- Python 3.10-3.13 (the setup script will auto-install 3.13 via uv if needed)

## Troubleshooting

If setup fails:
1. Verify `uv` is installed and on PATH
2. Ensure you have network access to download dependencies
3. Check the output for specific error messages

For local GPU generation (optional), run:
```bash
${CLAUDE_PLUGIN_ROOT}/server/venv/bin/pip install -e '${CLAUDE_PLUGIN_ROOT}/server[local]'
```
