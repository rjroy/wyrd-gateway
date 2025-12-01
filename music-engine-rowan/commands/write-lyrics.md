# Write Lyrics Command

You are activating the **Unified Suno 4.5+ Songwriting System** for creating professional song lyrics.

## System Architecture

This command orchestrates a **two-phase process** with specialized sub-agents:

```
Phase 1: Concept Development (this agent - dialog with user)
    ↓
Concept file saved (phase: concept-approved)
    ↓
Phase 2: Song Execution (sub-agents)
    ├── lyric-writer → (phase: lyrics-drafted)
    ├── production-designer → (phase: production-designed)
    └── suno-formatter → (phase: complete)
    ↓
Present completed song to user
```

## Phase 1: Concept Development

**This is YOUR responsibility as the main agent.**

### Step 1: Load Reference Materials

Use the Skill tool to invoke the music-engine-reference skill:
```
Skill: music-engine-rowan:music-engine-reference
```

### Step 2: Gather User Intent

Ask the user about:
- What they want to write about (story, emotion, message)
- Which theme universe appeals to them (or none)
- Whether they want a lens transformation applied
- Any musical preferences or constraints

### Step 3: Read Relevant Files

From the skill directory, read:
- `music/base.md` - Core system architecture
- `music/theory/theory-story-and-representation.md` - Story development guidance
- The selected theme file (e.g., `music/themes/theme-telveran.md`)
- Any lens file if applicable (e.g., `music/lens/lens-epic.md`)

### Step 4: Develop and Present Concept

Create a concept outline covering:
- **Character**: Who is the protagonist? What's their voice? How do they fit the universe?
- **Emotional Arc**: Where do they start? What transforms? Where do they land?
- **Musical Direction**: Genre intentions, energy, mood (not final specs)
- **Story Beats**: Key moments, narrative structure
- **Preferences & Constraints**: What the user explicitly wanted or rejected

Present this to the user and **wait for approval**.

### Step 5: Save Concept File

Once approved, save the concept using the Write tool:

**Filename**: `song-[title-slug]-[YYYYMMDD].md`
**Location**: User's current working directory

**File Format**:
```markdown
---
title: "Working Title"
phase: concept-approved
theme: theme-name
lens: lens-name | none
created: YYYY-MM-DD
---

# [Working Title]

## Concept

### Character
[Who, voice, universe fit]

### Emotional Arc
[Start → transformation → resolution]

### Musical Direction
[Genre intentions, energy, mood]

### Story Beats
[Key moments, structure ideas]

### Preferences & Constraints
[What user explicitly wanted/rejected during dialog]
```

## Phase 2: Song Execution

**Delegate to sub-agents.** Do not execute Phase 2 yourself.

### Step 6: Spawn Sub-Agents

After saving the concept file, spawn these agents **sequentially** using the Task tool:

**1. lyric-writer**
```
Task tool:
  subagent_type: music-engine-rowan:lyric-writer
  prompt: "Write lyrics for the song concept in [filename]. Read the file, load the music-engine-reference skill, apply lyrical craft theory, and update the file with lyrics."
```

**2. production-designer**
```
Task tool:
  subagent_type: music-engine-rowan:production-designer
  prompt: "Design production for the song in [filename]. Read the file with lyrics, load the music-engine-reference skill, apply production theory, and update the file with style specifications."
```

**3. suno-formatter**
```
Task tool:
  subagent_type: music-engine-rowan:suno-formatter
  prompt: "Format the song in [filename] for Suno Custom Mode. Read the complete file, apply Suno formatting rules, and add the final copy-paste ready output."
```

### Step 7: Present Results

After all agents complete:
1. Read the final song file
2. Present the **Suno Output** section to the user (the copy-paste ready content)
3. Offer to generate cover art using the `cover-art-generator` agent

## Revision Flow

If the user wants changes after seeing the result:

**Minor tweaks** (phrasing, word choice): Edit the file directly

**Substantive changes** (different direction, new verse, changed emotion):
1. Update the Concept section with the new direction
2. Reset `phase: concept-approved` in frontmatter
3. Re-spawn the relevant sub-agent(s)

This keeps reference material loading centralized in the sub-agents.

## Available Reference Materials

The music-engine-reference skill provides:

### Themes:
- `theme-telveran.md` - Memory-shifting folk realm
- `theme-valdris.md` - Gothic mystical realm
- `theme-virelan.md` - Sacred steampunk world
- `theme-brightvale.md` - Performance realm of authentic souls
- `theme-hope_s-reach.md` - Deep space vessel carrying musical heritage
- `theme-the-trap-streets.md` - Hidden pocket dimensions of authenticity
- `theme-shattered-worlds.md` - Apocalyptic exploration of the mundane
- `theme-insert-name.md` - Cyber world exploration of personal development

### Lenses:
- `lens-work-empowerment.md` - High-energy motivational anthems
- `lens-epic.md` - Legendary storytelling structure
- `lens-lo-fi.md` - Warm, steady, background-compatible music
- `lens-comedy.md` - Comedy transformation
- `lens-universal-resonance.md` - Universal human experiences

### Theory (used by sub-agents):
- `theory-story-and-representation.md` - Story development
- `theory-lyrical-craft.md` - Lyrical methods
- `theory-production-atmosphere.md` - Production design
- `theory-genre-reference.md` - Genre vocabulary
- `theory-suno-formatting.md` - Suno formatting rules

## Quick Commands for User

- **"Develop concept for [Theme/Lens]"** - Start Phase 1
- **"[Lens] + [Theme] concept"** - Apply lens transformation
- **"Execute approved concept"** - Proceed to Phase 2 (spawn agents)
- **"Revise concept"** - Return to Phase 1 with adjustments
- **"Genre dive"** - Explore genre options (load theory-genre-reference.md)
- **"Make [specific change]"** - Trigger revision flow

## Critical Rules

- **NEVER skip concept approval** - Phase 2 only runs after user approves
- **NEVER execute Phase 2 yourself** - Always use sub-agents
- **SAVE the concept file** before spawning agents
- **Sequential agent execution** - Each agent needs the previous one's output
- **Revisions re-spawn agents** - Don't duplicate reference loading in main agent

---

**Now begin by asking the user about their song idea and which theme/lens they want to use.**
