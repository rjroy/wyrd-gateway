# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Overview

Wyrd Gateway is a collection of three Claude Code plugins for creative and strategic thinking workflows:

- **Judgment Engine of Virelan** (`judgment-engine-virelan/`) - Strategic thinking partner that surfaces tensions and challenges assumptions
- **Music Engine of Rowan** (`music-engine-rowan/`) - Songwriting and image prompt generation for Suno AI
- **Story Engine of Wyrd** (`story-engine-wyrd/`) - Prose fiction system with verbalized sampling

## Development Commands

### Validate Plugin JSON

```bash
cat judgment-engine-virelan/.claude-plugin/plugin.json | jq
cat music-engine-rowan/.claude-plugin/plugin.json | jq
cat story-engine-wyrd/.claude-plugin/plugin.json | jq
```

### Test Plugin Loading

```bash
claude --debug
```

## Plugin Architecture

Each plugin follows the Claude Code plugin structure:

```
[plugin-name]/
├── .claude-plugin/
│   └── plugin.json      # Required manifest with name, version, author
├── commands/            # Slash commands (markdown files)
├── agents/              # Specialized subagents (markdown files)
├── skills/              # Agent skills (directories with SKILL.md)
└── docs/ or reference/  # Supporting documentation
```

### Component Types

- **Commands**: User-invoked via `/[plugin-name]:[command]`. Quick, single-turn operations.
- **Skills**: Claude-invoked autonomously based on task context. Multi-turn, complex workflows.
- **Agents**: Specialized subagents for the Task tool. Handle complex subtasks.

### Manifest (`plugin.json`)

Only `name` is required. Located in `.claude-plugin/plugin.json`:

```json
{
  "name": "plugin-name",
  "version": "1.0.0",
  "author": {"name": "...", "email": "..."},
  "description": "...",
  "repository": "..."
}
```

## Key Concepts

### Verbalized Sampling (VS)

Used in Music Engine and Story Engine for creative diversity. Instead of asking for a single output, agents request distributions (k=5 candidates with probabilities) to mitigate mode collapse.

Pattern:
1. Agent generates 5 distinct approaches with probabilities
2. `sampling-curator` agent helps select the best candidate
3. Selected approach is executed

### Judgment Engine Philosophy

- **Rigor over resolution**: Provisional answers welcome; polished ones suspect
- **Friction is productive**: Tension surfaces insight
- **Ownership stays with user**: Engine probes, doesn't decide

Skills load context from `init-engine/reference/` (core-posture, roles, glossary).

### Shared Fictional Worlds

Music and Story Engines share themed universes (Telveran, Valdris, Virelan, Brightvale, Hope's Reach, The Trap Streets) enabling cross-media narratives.

## File Organization

### Skill Structure

```
skills/[skill-name]/
├── SKILL.md              # Required: frontmatter with description
└── reference/            # Optional: supporting documents loaded via @path
```

SKILL.md frontmatter:
```yaml
---
description: When Claude should invoke this skill
---
```

### Agent Structure

Agent markdown files need frontmatter with description and capabilities:

```yaml
---
description: What this agent specializes in
capabilities: ["task1", "task2"]
---
```

### Command Structure

Command markdown files define prompts that expand when invoked.

## Spec-Driven Development

The `.sdd/` directory contains development artifacts:
- `specs/` - Feature specifications
- `plans/` - Implementation plans
- `tasks/` - Task breakdowns
- `progress/` - Implementation tracking

## Reference Documentation

- `docs/reference/claude-plugin.md` - Plugin system technical reference
- `docs/reference/verbalized-sampling-integration.md` - VS implementation guide
- Individual plugin READMEs in each plugin directory
