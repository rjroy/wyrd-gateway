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

## Troubleshooting

If setup fails:
1. Check that Python 3.10-3.13 is installed (3.14+ is not supported due to replicate/Pydantic V1 incompatibility)
2. If only Python 3.14+ is available, install 3.13 via `uv python install 3.13`
3. Ensure you have network access to download dependencies
4. Check the output for specific error messages

For local GPU generation (optional), run:
```bash
${CLAUDE_PLUGIN_ROOT}/server/venv/bin/pip install -e '${CLAUDE_PLUGIN_ROOT}/server[local]'
```
