# Wyrd Gateway

A collection of Claude Code plugins that extend Claude's capabilities with specialized thinking, creative, and analysis workflows.

## Overview

**Wyrd Gateway** provides five plugins for Claude Code:

### 🜇 Judgment Engine of Virelan

A strategic thinking partner that surfaces tensions, challenges assumptions, and shapes judgment through reflective pressure rather than prescriptive solutions.

**Philosophy**: Rigor over resolution. Friction is productive. Ownership stays with you.

- **Skills**: Writing workshop, idea crucible, exploratory reasoning, simulated debate, convergence moves
- **Commands**: `/trim`, `/sharpen`, `/digest`, `/primer`, `/diagnostic`, role shifts (`/quinn`, `/max`, `/mara`, `/herald`, `/echo`)

[View Judgment Engine Documentation →](judgment-engine-virelan/README.md)

### 🎵 Music Engine of Rowan

A creative songwriting and media generation system targeting Suno AI 5.0, featuring thematic fictional universes with distinct visual and musical identities.

**Philosophy**: Story-first songwriting with a multi-agent pipeline and verbalized sampling at every creative stage.

- **Themes**: Telveran, Valdris, Virelan, Brightvale, Hope's Reach, The Trap Streets, Shattered Worlds, Insert Name
- **Lenses**: Work empowerment, epic, lo-fi, comedy, universal resonance
- **Commands**: `/write-lyrics`, `/get-image-prompt`, `/get-video-prompt`
- **Agents**: Cover art generator, hook art generator, lyric writer, production designer, song reviewer, studio prep, Suno formatter, sampling curator

[View Music Engine Documentation →](music-engine-rowan/README.md)

### 📖 Story Engine of Wyrd

A prose fiction system for crafting coherent narratives with character depth, plot structure, and continuity validation.

**Philosophy**: Story-first creation with verbalized sampling to surface genuine creative alternatives.

- **Worlds**: Virelan, Valdris, Telveran, Brightvale, Hope's Reach, The Trap Streets, Shattered Worlds
- **Formats**: Short story, flash fiction, serialized, epic
- **Commands**: `/write-story`, `/develop-character`, `/plan-plot`, `/review-story`
- **Agents**: Concept developer, character builder, prose writer, quality checker, continuity validator, final review, sampling curator

[View Story Engine Documentation →](story-engine-wyrd/README.md)

### 🎨 Art Gen

AI image and video generation via the Replicate API, backed by Bun scripts. No Python or MCP server required.

**Philosophy**: Right model for the job — curated catalogs for text-to-image, img2img editing, video generation, and background removal.

- **Skills**: `generate-image` (text-to-image, img2img, video generation, background removal)
- **Commands**: `/init` (installs Bun dependencies)
- **Requires**: `REPLICATE_API_TOKEN` environment variable, [Bun](https://bun.sh)

[View Art Gen Documentation →](art-gen/README.md)

### 🎧 Audio Analysis

Audio and MIDI file analysis capabilities through standalone Python scripts.

**Philosophy**: Structured JSON output for every analysis so Claude can reason about musical data directly.

- **Skills**: `audio-analyzer` (tempo, key, beats, structure, chromagram, spectrogram), `midi-analyzer` (key, chords, melody, rhythm, structure)
- **Requires**: Python with `librosa`, `numpy`, `scipy`, `scikit-learn`, `music21`

[View Audio Analysis Documentation →](audio-analysis/README.md)

## Installation

### Prerequisites

- [Claude Code](https://claude.com/code) installed and configured
- Git (for cloning the repository)

### Install All Plugins

```bash
# Clone the repository to your Claude plugins directory
cd ~/.claude/plugins
git clone https://github.com/rjroy/wyrd-gateway.git
```

### Install Individual Plugins

If you only want specific plugins, symlink individual plugin directories:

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

# Or install only Art Gen
cd ~/.claude/plugins
ln -s /path/to/wyrd-gateway/art-gen art-gen

# Or install only Audio Analysis
cd ~/.claude/plugins
ln -s /path/to/wyrd-gateway/audio-analysis audio-analysis
```

### Verify Installation

Start Claude Code and check that the plugins are loaded:

```bash
claude --debug
```

You should see all installed plugins listed in the loaded plugins section.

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

This activates the multi-agent songwriting pipeline:
1. **Phase 1**: Concept development — k=5 concepts, user selects
2. **Phase 2**: Lyric writing, production design, song review, Suno formatting

**Generate cover art:**
```
/music-engine-rowan:get-image-prompt
```

**Generate a video hook:**
```
/music-engine-rowan:get-video-prompt
```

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

### Art Gen

**Install dependencies (first-time setup):**
```
/art-gen:init
```

**Generate an image:**
```
Generate an image of a mountain landscape at sunset
```

Claude will invoke the `generate-image` skill automatically when you ask for image generation.

### Audio Analysis

**Analyze an audio file:**
```
What's the tempo and key of this file? [attach audio file]
```

**Analyze a MIDI file:**
```
Show me the chord progression in this MIDI
```

Claude will invoke the `audio-analyzer` or `midi-analyzer` skill based on the file type.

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

**Pipeline** (`/write-lyrics`):
- Phase 1: concept development with k=5 sampling
- Phase 2: eight agents in sequence — lyric writer, production designer, song reviewer, Suno formatter
- Optional: cover art, video hooks, studio prep entries
- Verbalized sampling at every creative stage

**Media Commands**:
- `/write-lyrics` - Full songwriting pipeline to Suno-formatted output
- `/get-image-prompt` - k=3 cover art image prompts with theme-specific style guidance
- `/get-video-prompt` - k=3 motion prompts for animating a static image into a video hook

**Themed Universes**:
- **Telveran** - Haunting folk, reality shifts with collective memory
- **Valdris** - Dark ambient, gothic rock, ancient souls
- **Virelan** - Industrial folk, sacred steampunk
- **Brightvale** - Theatrical pop, performance realm of authentic souls
- **Hope's Reach** - Ambient electronic, deep space vessel carrying musical heritage
- **The Trap Streets** - Urban folk, hidden pocket dimensions
- **Shattered Worlds** - Post-rock, apocalyptic exploration
- **Insert Name** - Synthwave, cyber world and personal development

**Cross-Universe Lenses**:
- **Work Empowerment** - High-energy motivational anthems
- **Epic** - Legendary storytelling structure
- **Lo-fi** - Warm, steady, background-compatible music
- **Comedy** - Comedic transformation
- **Universal Resonance** - Universal appeal transformation

**Skills**:
- `music-engine-reference` - Reference library for all theme files, theory modules, and prompting guides
- `midi-lyric-analyzer` - Extracts melodic phrase lengths and syllable constraints from MIDI files for syllable-accurate lyric writing

**Output Formats**:
- Suno AI 5.0 Custom Mode (lyrics, style, excluded tags)
- Cover art image prompts
- Video hook motion prompts
- Per-segment studio editor entries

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
- `final-review` - Fresh-eyes review with no prior creative context
- `sampling-curator` - Manages VS selection workflow

**Skills**:
- `story-engine-reference` - Reference library for all worlds, theory modules, and format guidelines
- `story-compiler` - Compiles multi-chapter stories into a single formatted manuscript

**Commands**:
- `/write-story` - Full story creation workflow
- `/develop-character` - Character development focus
- `/plan-plot` - Plot structure and scene breakdown
- `/review-story` - Quality and continuity assessment

**Shared Worlds** (with Music Engine):
- Stories and songs can inhabit the same fictional universes
- Consistent theming enables cross-media narratives
- Character arcs can span prose and music

### Art Gen

**Skill** (`generate-image`):
- Text-to-image generation via Replicate API
- img2img editing (image-to-image transformation)
- Image-to-video animation (5-second 720p MP4)
- Background removal

**Model Catalogs** (loaded at invocation):
- Image models — `flux-2-pro` for final output, `flux-schnell` for rapid iteration
- Video models — categorized by use case (iteration, animation, stylized, photorealistic, premium)
- img2img models
- Background removal models

**Setup**:
- Requires `REPLICATE_API_TOKEN` in environment
- Run `/art-gen:init` once to install Bun dependencies
- No Python or MCP server needed

### Audio Analysis

**Audio Analyzer skill** (WAV, MP3, FLAC, OGG, M4A):
- Tempo/BPM detection
- Key and mode identification
- Beat tracking
- Song structure analysis
- Chromagram (pitch class distribution)
- Spectrogram visualization
- Harmonic-percussive separation
- Audio similarity comparison

**MIDI Analyzer skill** (.mid, .midi):
- Key detection with modulation tracking
- Chord progression with Roman numeral analysis
- Melodic motif detection
- Rhythmic analysis (time signature, syncopation)
- Structural form detection (A-B-A, verse-chorus)
- Composition complexity metrics

**Setup**:
```bash
pip install librosa numpy scipy scikit-learn matplotlib soundfile music21
```

## Documentation

- [CLAUDE.md](CLAUDE.md) - Developer guide for working with this codebase
- [Judgment Engine README](judgment-engine-virelan/README.md) - Full Judgment Engine documentation
- [Music Engine README](music-engine-rowan/README.md) - Full Music Engine documentation
- [Story Engine README](story-engine-wyrd/README.md) - Full Story Engine documentation
- [Art Gen README](art-gen/README.md) - Full Art Gen documentation
- [Audio Analysis README](audio-analysis/README.md) - Full Audio Analysis documentation
- [Plugin Reference](docs/reference/claude-plugin.md) - Claude Code plugin system reference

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
└── reference/ or docs/      # Supporting documentation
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
- **Video hooks**: Create motion prompts for animating cover art
- **MIDI-matched lyrics**: Write syllable-accurate lyrics to an existing melody

### Story Engine

- **Short fiction**: Craft complete short stories with coherent narrative arcs
- **Character development**: Build deep character profiles with psychological frameworks
- **World exploration**: Write prose within the shared fictional universes
- **Cross-media projects**: Create stories that pair with Music Engine albums
- **Scene crafting**: Develop individual scenes with voice differentiation
- **Series development**: Plan and write serialized fiction with continuity tracking

### Art Gen

- **Image generation**: Create images from text prompts via Replicate
- **Image editing**: Transform and refine existing images with img2img
- **Video hooks**: Animate a static image into a 5-second video
- **Background removal**: Strip backgrounds for use in other compositions
- **Rapid iteration**: Use budget models for exploration, premium models for finals

### Audio Analysis

- **Songwriting**: Detect key and tempo of reference tracks before writing
- **MIDI analysis**: Extract chord progressions and motifs from MIDI files
- **Music production**: Analyze structure and rhythm patterns
- **Lyric fitting**: Understand phrase lengths and stress patterns from a melody
- **Audio comparison**: Measure similarity between two audio files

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
- [Replicate](https://replicate.com) - AI model API (Art Gen)
- [Model Context Protocol (MCP)](https://modelcontextprotocol.io) - External tool integration

---

> _"Fluency once replaced judgment. This engine exists so that never happens again."_
> — Judgment Engine philosophy

> _"Story-first songwriting where musical decisions serve narrative needs."_
> — Music Engine philosophy

> _"Genuine alternatives surface when you ask for distributions, not instances."_
> — Story Engine philosophy
