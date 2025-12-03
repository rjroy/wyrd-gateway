# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Overview

**Wyrd Gateway** is a Claude Code plugin repository containing two distinct plugins that extend Claude's capabilities with specialized thinking and creative workflows.

### Plugins

**judgment-engine-virelan/** - Strategic thinking partner that surfaces tensions, challenges assumptions, and shapes judgment through reflective pressure rather than prescriptive solutions.

**music-engine-rowan/** - Creative songwriting and image prompt generation system for Suno AI 4.5, featuring thematic fictional universes with distinct visual and musical identities. Uses a reference skill to provide access to themes, theory modules, and lenses.

## Repository Structure

```
wyrd-gateway/
├── judgment-engine-virelan/
│   ├── .claude-plugin/
│   │   └── plugin.json          # Plugin manifest
│   ├── commands/                 # Slash commands (/trim, /sharpen, etc.)
│   └── skills/                   # Agent skills (writing-workshop, idea-crucible, etc.)
├── music-engine-rowan/
│   ├── .claude-plugin/
│   │   └── plugin.json          # Plugin manifest
│   ├── agents/                   # Subagents (cover-art-generator)
│   ├── commands/                 # Slash commands (/write-lyrics, /get-image-prompt)
│   └── skills/                   # Skills (music-engine-reference)
│       └── music-engine-reference/
│           ├── SKILL.md          # Skill manifest and documentation
│           ├── music/            # Theme files, theory modules, lens transformations
│           └── images/           # Image generation reference
├── reference/
│   └── claude-plugin.md         # Plugin system reference
└── LICENSE                       # MIT License
```

## Plugin Architecture

Both plugins follow the standard Claude Code plugin structure:
- **`.claude-plugin/plugin.json`** - Required manifest with metadata (name, version, author, description, repository, license)
- **`commands/`** - Markdown files defining slash commands (executed via SlashCommand tool)
- **`skills/`** - Directories with SKILL.md files (Claude autonomously invokes based on task context)
- **`agents/`** - Markdown files describing specialized subagents (invoked via Task tool)

### Judgment Engine Components

**Commands** (quick single-turn operations):
- `/trim` - Cut 10-15% to expose what matters
- `/sharpen` - Push vague writing into sharper shape
- `/digest` - Compress conversations into portable signal
- `/primer` - Extract 3 questions from current context
- `/diagnostic` - Show system state
- Role shifts: `/quinn`, `/max`, `/mara`, `/herald`, `/echo`

**Skills** (complex multi-turn modes):
- `writing-workshop` - Strengthen drafts without surrendering authorship
- `coherence-pass` - Find patterns in notes without forcing structure
- `idea-crucible` - Break ideas apart before building them
- `qa-runner` - Interactive questioning, one prompt at a time
- `simulated-debate` - Multi-voice argument to reveal tensions
- `exploratory-reasoning` - Generate multiple distinct thinking paths
- `convergence-move` - Move forward when nothing fully resolves
- `judgment-traceback` - Understand why the system said what it said
- `init-engine` - Foundation context (core posture, roles, glossary)

### Music Engine Components

**Commands**:
- `/write-lyrics` - Activates unified Suno 4.5+ songwriting system with two-phase workflow (concept development → song execution)
- `/get-image-prompt` - Generate image prompts for song cover art

**Skills**:
- `music-engine-reference` - Reference library providing access to all themes, theory modules, lenses, and image generation resources. Commands invoke this skill to load reference materials.

**Agents** (Phase 2 sub-agents for `/write-lyrics`):
- `lyric-writer` - Writes lyrics from approved concept, applies lyrical craft theory
- `production-designer` - Designs production/atmosphere, selects genre and instrumentation
- `suno-formatter` - Formats final output for Suno Custom Mode input
- `cover-art-generator` - Creates cover art for completed songs using wyrd-gen MCP

**Reference Architecture** (within music-engine-reference skill):
- `music/base.md` - Master system architecture and two-phase workflow
- `music/theory/` - Story, lyrical craft, production atmosphere, Suno formatting
- `music/themes/` - Telveran, Valdris, Virelan, Brightvale, Hope's Reach, Trap Streets, etc.
- `music/lens/` - Work empowerment, epic, lo-fi, comedy, universal resonance transformations
- `music/songwriters/` - Songwriter personas (Lyra)
- `images/` - Image generation guidance and Suno theme art styles

## Development Workflow

### Making Changes to Plugins

When modifying plugin components:
1. **Metadata changes**: Edit `.claude-plugin/plugin.json`
2. **Command changes**: Edit markdown files in `commands/` directory
3. **Skill changes**: Edit SKILL.md files in `skills/[skill-name]/` directories
4. **Agent changes**: Edit markdown files in `agents/` directory
5. **Reference changes**: Edit markdown files in `reference/` directory (music-engine only)

### Plugin Manifest Requirements

Each `plugin.json` must include:
- `name` (required): Unique identifier in kebab-case
- `version`: Semantic version (e.g., "1.0.0")
- `author`: Object with name and email
- `description`: Brief explanation of plugin purpose
- `repository`: Source code URL
- `license`: License identifier (MIT for this repo)

### Testing Plugin Changes

After making changes:
1. Verify JSON syntax in `plugin.json` files
2. Test command invocations: commands appear as `/[plugin-name]:[command-name]`
3. Test skill invocations: Claude should auto-invoke based on task context
4. Check that reference files load correctly when commands/skills execute

### Git Workflow

Standard git operations:
```bash
git status                    # Check current state
git diff                      # See changes
git add [files]              # Stage changes
git commit -m "message"      # Commit with message
git push                      # Push to remote
```

## Plugin Design Philosophy

### Judgment Engine
- **Rigor over resolution**: Tension is productive; friction surfaces insight
- **Ownership is the goal**: Assistant probes, doesn't decide
- **Challenge as default**: Agreement must be earned
- **Voice integrity over fluency**: Preserves tone, reflects user's thinking

### Music Engine
- **Two-phase creation**: Concept development (story/character/musical strategy) → execution (lyrics/production/formatting)
- **Story-first approach**: Musical decisions serve narrative needs
- **Universe-based theming**: Consistent fictional worlds with distinct musical/visual identities
- **Lens transformations**: Cross-universe style applications (work empowerment, epic, lo-fi, etc.)

## Key Constraints and Guidelines

### Music Engine Workflow
- **Mandatory two-phase process**: Never create songs without approved concept outline
- **Custom Mode ONLY**: Separate lyrics, style, and excluded fields for Suno
- **BPM numbers ONLY**: Never use Italian tempo markings
- **Theory module loading**: Load contextually during workflow, not all at once
- **Quality checkpoints**: Run before presenting lyrics

### Judgment Engine Workflow
- **Skills vs Commands**: Use skills for multi-turn interaction, commands for quick operations
- **Role shifts**: Different personas provide different types of pressure/reflection
- **Friction is intentional**: System optimizes for pressure testing, not polish
- **Context loading**: init-engine skill loads foundational context when any Judgment Engine skill/command is invoked

## Common Tasks

### Adding a New Theme (Music Engine)
1. Create `music-engine-rowan/skills/music-engine-reference/music/themes/theme-[name].md`
2. Include: world description, musical signature, visual identity, character archetypes, cultural elements
3. Update theme list in `music/base.md`, `commands/write-lyrics.md`, and `skills/music-engine-reference/SKILL.md`

### Adding a New Skill (Judgment Engine)
1. Create `judgment-engine-virelan/skills/[skill-name]/SKILL.md`
2. Add frontmatter with description and usage context
3. Include skill instructions, examples, when to use
4. Update README.md skill list

### Adding a New Command
1. Create `[plugin-name]/commands/[command-name].md`
2. Add frontmatter if needed
3. Write command activation instructions
4. Test invocation via `/[plugin-name]:[command-name]`

## External Dependencies

### Music Engine
- **Suno AI 4.5**: Target platform for song generation
- **wyrd-gen MCP**: Image generation for cover art (via cover-art-generator agent)
- **Genre reference**: https://howtopromptsuno.com/genre-list

### Judgment Engine
- No external dependencies (pure prompt engineering)

## File Naming Conventions

- Plugin manifests: `.claude-plugin/plugin.json`
- Commands: `commands/[name].md` (kebab-case)
- Skills: `skills/[name]/SKILL.md` (kebab-case directory)
- Agents: `agents/[name].md` (kebab-case)
- Reference files: `reference/[category]/[name].md` (kebab-case)
- Themes: `theme-[name].md`
- Lenses: `lens-[name].md`
- Theory: `theory-[name].md`

## Plugin Distribution

This repository follows MIT License. Both plugins share:
- **Author**: Ronald Roy (gsdwig@gmail.com)
- **Repository**: https://github.com/rjroy/wyrd-gateway.git
- **License**: MIT

Plugins are independent and can be installed separately or together.
