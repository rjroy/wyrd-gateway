---
date: 2026-01-01
status: complete
---
# Retro: art-gen-mcp Optional Dependencies

## Summary

Fixed MCP server startup timeout by making heavy ML dependencies (torch, diffusers, transformers, accelerate) optional. Base install now completes in seconds instead of minutes.

## What Went Well

- Root cause was clear once we looked at the cached venv's site-packages (only pip installed)
- Solution was straightforward: split dependencies, guard imports, fail fast
- The fix improves the experience for all users, not just those hitting the timeout

## What Could Improve

- The original startup script swallowed errors (`> /dev/null 2>&1`), hiding the real problem
- First fix attempt (re-run pip install if import fails) would have worked but still been slow
- Should have recognized earlier that on-demand installation of multi-GB dependencies during MCP startup was fundamentally flawed

## Lessons Learned

- MCP servers have hard timeouts (30s). Anything that might take longer than that needs to happen outside the startup path.
- Don't swallow errors during setup. If something fails silently, it becomes invisible until it causes a downstream failure with no context.
- Optional dependencies should be optional from the start. Adding torch/diffusers to base deps was optimistic; most users want Replicate, not local GPU generation.
- Fail fast with clear messages. "Install with pip install -e '.[local]'" is actionable. A 30s timeout followed by "no extra info" is not.

## Artifacts

- PR: https://github.com/rjroy/wyrd-gateway/pull/28
- Changed files: pyproject.toml, art-gen.sh, local_image.py, server.py, generators/__init__.py
- Added: scripts/setup.sh
