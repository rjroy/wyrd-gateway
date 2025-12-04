# Wyrd Gateway

A collection of Claude Code plugins that extend Claude's capabilities with specialized thinking and creative workflows.

## Overview

**Wyrd Gateway** provides three creative plugins for Claude Code:

### 🜇 Judgment Engine of Virelan

A strategic thinking partner that surfaces tensions, challenges assumptions, and shapes judgment through reflective pressure rather than prescriptive solutions.

**Philosophy**: Rigor over resolution. Friction is productive. Ownership stays with you.

- **Skills**: Writing workshop, idea crucible, exploratory reasoning, simulated debate, convergence moves
- **Commands**: `/trim`, `/sharpen`, `/digest`, `/primer`, `/diagnostic`, role shifts (`/quinn`, `/max`, `/mara`, `/herald`, `/echo`)

[View Judgment Engine Documentation →](judgment-engine-virelan/README.md)

### 🎵 Music Engine of Rowan

A creative songwriting and image prompt generation system for Suno AI 4.5, featuring thematic fictional universes with distinct visual and musical identities.

**Philosophy**: Story-first songwriting with two-phase creation (concept development → execution).

- **Themes**: Telveran, Valdris, Virelan, Brightvale, Hope's Reach, The Trap Streets
- **Lenses**: Work empowerment, epic, lo-fi, comedy, universal resonance
- **Commands**: `/write-lyrics`, `/get-image-prompt`
- **Agents**: Cover art generator, lyric writer, production designer, sampling curator

### 📖 Story Engine of Wyrd

A prose fiction system for crafting coherent narratives with character depth, plot structure, and continuity validation.

**Philosophy**: Story-first creation with verbalized sampling to surface genuine creative alternatives.

- **Worlds**: Virelan, Valdris, Telveran, Brightvale, Hope's Reach, The Trap Streets, Shattered Worlds
- **Formats**: Short story, flash fiction, serialized, epic
- **Commands**: `/write-story`, `/develop-character`, `/plan-plot`, `/review-story`
- **Agents**: Concept developer, character builder, prose writer, quality checker, continuity validator

## Installation

### Prerequisites

- [Claude Code](https://claude.com/code) installed and configured
- Git (for cloning the repository)

### Install Both Plugins

```bash
# Clone the repository to your Claude plugins directory
cd ~/.claude/plugins
git clone https://github.com/rjroy/wyrd-gateway.git
```

### Install Individual Plugins

If you only want one plugin, you can symlink individual plugin directories:

```bash
# Install only Judgment Engine
cd ~/.claude/plugins
ln -s /path/to/wyrd-gateway/judgment-engine-virelan judgment-engine-virelan

# Or install only Music Engine
cd ~/.claude/plugins
ln -s /path/to/wyrd-gateway/music-engine-rowan music-engine-rowan

# Or install only Story Engine
cd ~/.claude/plugins
ln -s /path/to/wyrd-gateway/story-engine-wyrd story-engine-wyrd
```

### Verify Installation

Start Claude Code and check that the plugins are loaded:

```bash
claude --debug
```

You should see all three plugins listed in the loaded plugins section.

## Quick Start

### Judgment Engine

**Test an idea before building it:**
```
/judgment-engine-virelan:diagnostic
```

**Strengthen a draft:**
```
Use the writing-workshop skill to help me refine this document
```

**Apply structured pressure:**
```
Use the idea-crucible skill to test this feature concept
```

**Quick text operations:**
```
/judgment-engine-virelan:trim
/judgment-engine-virelan:sharpen
```

**Shift thinking mode:**
```
/judgment-engine-virelan:max      # Challenge mode
/judgment-engine-virelan:quinn    # Calm reflection
/judgment-engine-virelan:echo     # Pure reflection
```

### Music Engine

**Create a song:**
```
/music-engine-rowan:write-lyrics
```

This activates the two-phase songwriting workflow:
1. **Phase 1**: Concept development (character, emotional journey, musical strategy)
2. **Phase 2**: Song execution (lyrics, production, formatting)

**Generate cover art:**
```
/music-engine-rowan:get-image-prompt
```

Or let Claude automatically invoke the `cover-art-generator` agent after completing a song.

### Story Engine

**Write a story:**
```
/story-engine-wyrd:write-story
```

This activates the story creation workflow:
1. **Concept**: Develop premise, characters, and narrative arc
2. **Character Building**: Deep character development with desire/fear frameworks
3. **Prose Writing**: Draft scenes with POV differentiation and voice consistency
4. **Quality Review**: Continuity validation and craft assessment

**Develop a character:**
```
/story-engine-wyrd:develop-character
```

**Plan a plot:**
```
/story-engine-wyrd:plan-plot
```

## Features

### Judgment Engine

**Skills** (multi-turn interactive modes):
- `writing-workshop` - Strengthen drafts without surrendering authorship
- `coherence-pass` - Find genuine patterns in fragmented notes
- `idea-crucible` - Break ideas apart before building them
- `qa-runner` - Interactive interrogation, one question at a time
- `simulated-debate` - Multi-voice argument to reveal tensions
- `exploratory-reasoning` - Generate multiple distinct reasoning paths
- `convergence-move` - Move forward when nothing fully resolves
- `judgment-traceback` - Understand the system's reasoning

**Commands** (quick single-turn operations):
- `/trim` - Cut 10-15% to expose what matters
- `/sharpen` - Push vague writing into sharper shape
- `/digest` - Compress conversations into portable signal
- `/primer` - Extract 3 questions from current context
- `/diagnostic` - Show system state and available moves
- Role shifts: `/quinn`, `/max`, `/mara`, `/herald`, `/echo`

### Music Engine

**Workflow**:
- Two-phase creation process ensures story-driven songwriting
- Mandatory concept approval before execution
- Contextual theory module loading (story, lyrical craft, production, formatting)
- Quality checkpoints before presenting lyrics

**Themed Universes**:
- **Telveran** - Memory-shifting folk realm
- **Valdris** - Gothic mystical realm
- **Virelan** - Sacred steampunk world
- **Brightvale** - Performance realm of authentic souls
- **Hope's Reach** - Deep space vessel carrying musical heritage
- **The Trap Streets** - Hidden pocket dimensions of authenticity

**Cross-Universe Lenses**:
- **Work Empowerment** - High-energy motivational anthems
- **Epic** - Legendary storytelling structure
- **Lo-fi** - Warm, steady, background-compatible music
- **Comedy** - Comedic transformation
- **Universal Resonance** - Universal appeal transformation

**Output Formats**:
- Suno AI 4.5 Custom Mode (lyrics, style, excluded tags)
- Cover art image prompts
- Genre-specific formatting and production guidance

### Story Engine

**Workflow**:
- Verbalized Sampling at each creative stage (k=5 alternatives with probabilities)
- Concept approval before prose drafting
- Character sheets with desire/fear/inversion frameworks
- POV differentiation and voice consistency
- Continuity validation across scenes

**Agents**:
- `concept-developer` - Develops story premises with VS alternatives
- `character-builder` - Creates deep character profiles
- `prose-writer` - Drafts scenes with voice differentiation
- `quality-checker` - Assesses craft and coherence
- `continuity-validator` - Validates consistency across narrative
- `sampling-curator` - Manages VS selection workflow

**Commands**:
- `/write-story` - Full story creation workflow
- `/develop-character` - Character development focus
- `/plan-plot` - Plot structure and scene breakdown
- `/review-story` - Quality and continuity assessment

**Shared Worlds** (with Music Engine):
- Stories and songs can inhabit the same fictional universes
- Consistent theming enables cross-media narratives
- Character arcs can span prose and music

## Documentation

- [CLAUDE.md](CLAUDE.md) - Developer guide for working with this codebase
- [Judgment Engine README](judgment-engine-virelan/README.md) - Full Judgment Engine documentation
- [Judgment Engine Installation](judgment-engine-virelan/INSTALL.md) - Installation guide
- [Plugin Reference](reference/claude-plugin.md) - Claude Code plugin system reference

## Architecture

### Plugin Structure

Each plugin follows the standard Claude Code plugin structure:

```
[plugin-name]/
├── .claude-plugin/
│   └── plugin.json          # Manifest with metadata
├── commands/                 # Slash commands
├── skills/                   # Agent skills
├── agents/                   # Specialized subagents
└── reference/               # Supporting documentation
```

### How It Works

**Skills** are autonomously invoked by Claude when the task context matches the skill's description. Claude decides when to use them.

**Commands** are explicitly invoked by users or Claude using the `/[plugin-name]:[command-name]` syntax.

**Agents** are specialized subagents that Claude can invoke via the Task tool when appropriate.

## Use Cases

### Judgment Engine

- **Product decisions**: Test ideas before committing resources
- **Architecture reviews**: Surface hidden assumptions in system designs
- **Writing refinement**: Strengthen documents without losing voice
- **Strategic thinking**: Explore multiple reasoning paths for complex problems
- **Team planning**: Generate structured questions for planning sessions
- **Technical design**: Challenge assumptions in implementation plans

### Music Engine

- **Creative songwriting**: Develop story-driven lyrics for Suno AI
- **World-building**: Explore fictional universes through music
- **Genre experimentation**: Apply lenses to transform themes across styles
- **Cover art creation**: Generate matching visuals for songs
- **Musical storytelling**: Craft narratives with authentic characters
- **Atmospheric design**: Coordinate production elements for thematic coherence

### Story Engine

- **Short fiction**: Craft complete short stories with coherent narrative arcs
- **Character development**: Build deep character profiles with psychological frameworks
- **World exploration**: Write prose within the shared fictional universes
- **Cross-media projects**: Create stories that pair with Music Engine albums
- **Scene crafting**: Develop individual scenes with voice differentiation
- **Series development**: Plan and write serialized fiction with continuity tracking

## Development

### Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

**When adding new components:**

1. **Commands**: Create markdown files in `[plugin]/commands/`
2. **Skills**: Create directories with `SKILL.md` in `[plugin]/skills/`
3. **Agents**: Create markdown files in `[plugin]/agents/`
4. **Themes** (Music Engine): Create theme files in `reference/music/themes/`

See [CLAUDE.md](CLAUDE.md) for detailed development guidelines.

### Testing

After making changes:

```bash
# Verify JSON syntax
cat [plugin]/.claude-plugin/plugin.json | jq

# Test in Claude Code with debug mode
claude --debug
```

### Version History

See git commit history for detailed changelog:

```bash
git log --oneline
```

## License

MIT License - see [LICENSE](LICENSE) for details.

Copyright (c) 2025 Ronald Roy

## Author

**Ronald Roy**
- Email: gsdwig@gmail.com
- Repository: https://github.com/rjroy/wyrd-gateway

## Support

This is an independent plugin collection, not officially supported by Anthropic.

For issues, questions, or contributions:
- Open an issue on GitHub
- Submit a pull request with improvements
- Check existing documentation in `CLAUDE.md` and plugin READMEs

## Acknowledgments

Built for Claude Code, leveraging the power of:
- [Claude Code](https://claude.com/code) - AI-powered CLI assistant
- [Suno AI](https://suno.com) - Music generation platform (Music Engine)
- [Model Context Protocol (MCP)](https://modelcontextprotocol.io) - External tool integration

---

> _"Fluency once replaced judgment. This engine exists so that never happens again."_
> — Judgment Engine philosophy

> _"Story-first songwriting where musical decisions serve narrative needs."_
> — Music Engine philosophy

> _"Genuine alternatives surface when you ask for distributions, not instances."_
> — Story Engine philosophy
