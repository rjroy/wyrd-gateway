# Art-Gen MCP Server

An MCP (Model Context Protocol) server that enables AI image generation through Replicate's API. Integrates with Claude Desktop to provide seamless image generation capabilities.

## Features

- Generate images using a curated set of AI models (Flux 2 Pro, Flux Schnell, Ideogram, Recraft)
- Simple text-to-image generation via natural language prompts
- Model discovery with quality ratings and cost information
- Full MCP protocol compliance for Claude Desktop integration

## Quick Start

### Prerequisites

- Python 3.10 or higher
- pip
- A Replicate API token ([get one here](https://replicate.com/account/api-tokens))

### Installation

```bash
# Clone or navigate to the project
cd art-gen

# Create a virtual environment
python -m venv venv

# Activate the virtual environment
source venv/bin/activate  # Linux/macOS
# or
venv\Scripts\activate  # Windows

# Install dependencies
pip install -e .
```

### Usage with Claude Desktop

1. Install the package (see above)

2. Create a `.env` file in the project root with your Replicate API token:
   ```
   REPLICATE_API_TOKEN=r8_your_token_here
   ```

3. Add to your Claude Desktop configuration file:

**macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
**Windows:** `%APPDATA%\Claude\claude_desktop_config.json`
**Linux:** `~/.config/Claude/claude_desktop_config.json`

```json
{
  "mcpServers": {
    "art-gen": {
      "command": "/absolute/path/to/art-gen/scripts/art-gen.sh"
    }
  }
}
```

Or for Claude Code, add to `.claude/mcp.json`:
```json
{
  "mcpServers": {
    "art-gen": {
      "command": "/absolute/path/to/art-gen/scripts/art-gen.sh"
    }
  }
}
```

**Note:** The `art-gen.sh` script automatically handles:
- Capturing the directory where you invoke Claude from (for saving images)
- Loading environment variables from `.env` via 1Password CLI (`op`)
- Activating the Python virtual environment
- Running the MCP server

4. Restart Claude Desktop or reload Claude Code

5. Start generating images:
   - "Generate an image of a cat wearing a space suit"
   - "Create a cyberpunk cityscape with neon lights"
   - "Show me a serene mountain landscape at sunset"

## Available Tools

### generate_image_replicate

Generate images using AI models.

**Parameters:**
- `prompt` (required): Description of the image to generate
- `model` (required): Model ID from catalog (use `list_image_models_replicate` to see options)
- `output_file_name` (required): Filename to save (e.g., "my-image.png")
- `output_directory` (optional): Directory to save the output file
- `parameters` (optional): Model-specific settings (aspect_ratio, resolution, etc.)

### list_image_models_replicate

List available image generation models with descriptions, costs, and quality ratings.

### get_model_parameters_replicate

Query available parameters for a specific model.

## Supported Models

| Model | Cost | Best For |
|-------|------|----------|
| black-forest-labs/flux-2-pro | $0.05 | Final/polished images - best quality |
| black-forest-labs/flux-schnell | $0.003 | Rapid iteration and drafts |
| ideogram-ai/ideogram-v3-balanced | $0.06 | Images containing text |
| recraft-ai/recraft-v3-svg | $0.08 | SVG vector format |

**Recommendation**: Use `flux-2-pro` for production, `flux-schnell` for exploration.

## Documentation

Comprehensive documentation is available in the `docs/reference/` directory:

- **[MCP_OVERVIEW.md](docs/reference/MCP_OVERVIEW.md)** - Understanding the Model Context Protocol
- **[REPLICATE_API.md](docs/reference/REPLICATE_API.md)** - Replicate API reference and model details
- **[TOOLS.md](docs/reference/TOOLS.md)** - Detailed tool documentation and examples
- **[CONFIGURATION.md](docs/reference/CONFIGURATION.md)** - Setup and configuration guide

## Development

```bash
# Create and activate virtual environment (if not already done)
python -m venv venv
source venv/bin/activate  # Linux/macOS
# or
venv\Scripts\activate  # Windows

# Install in editable mode
pip install -e .

# Run the server directly
python -m art_gen_mcp.server

# Or use the installed script
art-gen-mcp
```

## Project Structure

```
art-gen/
├── src/
│   └── art_gen_mcp/
│       ├── __init__.py
│       └── server.py     # Main MCP server implementation
├── docs/
│   └── reference/        # Documentation
│       ├── MCP_OVERVIEW.md
│       ├── REPLICATE_API.md
│       ├── TOOLS.md
│       └── CONFIGURATION.md
├── venv/                 # Virtual environment (not in git)
├── pyproject.toml
└── README.md
```

## Troubleshooting

### Server won't start
- Verify `REPLICATE_API_TOKEN` is set in the environment
- Ensure Python virtual environment is activated
- Check that `pip install -e .` completed successfully

### Image generation fails
- Confirm your Replicate API token is valid
- Check you have sufficient credits at replicate.com
- Review the model name for typos

### Claude Desktop doesn't show the tools
- Restart Claude Desktop after config changes
- Verify JSON syntax in config file
- Check Claude Desktop logs for errors

## Contributing

Contributions welcome! Please feel free to submit issues or pull requests.

## License

MIT

## Resources

- [Model Context Protocol Specification](https://spec.modelcontextprotocol.io/)
- [Replicate Documentation](https://replicate.com/docs)
- [Claude Desktop](https://claude.ai/desktop)
