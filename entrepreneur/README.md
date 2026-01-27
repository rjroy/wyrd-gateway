# Entrepreneur

Business ideation and design tools for entrepreneurs.

## Skills

### prototype-renderer

Generates UI mockup variations through iterative exploration and refinement.

**Triggers:** "render prototype mockups", "design my app", "show me UI concepts", "generate interface designs", "mockup my idea", "visualize my app"

**Two-Phase Workflow:**

1. **Exploration (flux-schnell @ $0.003/image)**
   - Rapid iteration on feel and direction
   - Generate 20-30 variations
   - User selects what resonates
   - Text is garbage but aesthetic is evaluable

2. **Refinement (nano-banana-pro @ $0.15/image)**
   - Analyze selected schnell outputs
   - Refine prompt based on what worked
   - Generate 2-3 polished finals with readable text

**Cost:** ~$0.40-0.55 per full exploration + refinement cycle

**Key Principles:**
- Describe the **problem**, not the layout
- Use evocative aesthetic language, not generic terms like "modern"
- Let the model interpret rather than execute a spec
- Schnell for feel, banana for fidelity

## Installation

This plugin is part of the wyrd-gateway collection. Install by adding the plugin directory to your Claude Code plugins path.

## Requirements

- art-gen-mcp plugin (for image generation via Replicate)
- Replicate API key configured
