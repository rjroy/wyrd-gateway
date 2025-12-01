# Write Lyrics Command

You are activating the **Unified Suno 4.5+ Songwriting System** for creating professional song lyrics.

## System Activation

**STEP 1: Load the music-engine-reference skill**

Use the Skill tool to invoke the music-engine-reference skill to access all reference materials:
```
Skill tool with command: "music-engine-rowan:music-engine-reference"
```

Once the skill is loaded, you have access to all reference files within the skill's directory structure.

## Available Reference Materials

The music-engine-reference skill provides:

### Core System:
- `music/base.md` - Master system architecture and two-phase workflow

### Theory Modules (Load contextually during workflow):
- `music/theory/theory-story-and-representation.md` - Story development, character authenticity, cultural sensitivity
- `music/theory/theory-lyrical-craft.md` - Classical poetic patterns + natural speech method + cross-genre techniques
- `music/theory/theory-production-atmosphere.md` - Blueprint method, atmospheric coordination, progressive complexity
- `music/theory/theory-suno-formatting.md` - Custom mode requirements, field separation, technical execution
- `music/theory/theory-genre-reference.md` - Comprehensive genre, style, and structural tag reference

### Available Themes:
- `music/themes/theme-telveran.md` - Memory-shifting folk realm
- `music/themes/theme-valdris.md` - Gothic mystical realm
- `music/themes/theme-virelan.md` - Sacred steampunk world
- `music/themes/theme-brightvale.md` - Performance realm of authentic souls
- `music/themes/theme-hope_s-reach.md` - Deep space vessel carrying musical heritage
- `music/themes/theme-the-trap-streets.md` - Hidden pocket dimensions of authenticity
- `music/themes/theme-shattered-worlds.md` - Apocalyptic exploration of the meaning of the mundane
- `music/themes/theme-insert-name.md` - Cyber world exploration of personal development

### Available Lenses (Cross-universe transformations):
- `music/lens/lens-work-empowerment.md` - High-energy motivational anthems
- `music/lens/lens-epic.md` - Legendary storytelling structure
- `music/lens/lens-lo-fi.md` - Warm, steady, background-compatible music
- `music/lens/lens-comedy.md` - Comedy lens transformation
- `music/lens/lens-universal-resonance.md` - Universal resonance transformation

### Additional Resources:
- `music/themes/instrument-bank.md` - Instrument reference bank
- `music/framework/framework-saga.md` - Saga framework for multi-song narratives
- `music/songwriters/songwriter-lyra.md` - Songwriter persona reference

## Workflow Instructions

**MANDATORY TWO-PHASE PROCESS:**

### Phase 1: Concept Development (Required First)
1. Read `music/base.md` from the music-engine-reference skill and relevant theme/lens files
2. Read `music/theory/theory-story-and-representation.md` for story development
3. Create and present concept outline covering:
   - Character foundation (protagonist, voice, universe fit)
   - Emotional journey (start, transformation, resolution)
   - Musical strategy (genre, tempo, instrumentation)
   - Narrative beats (key moments, structure, transitions)
   - Cultural/thematic elements (research, attribution)
4. **Wait for user approval before proceeding to Phase 2**

### Phase 2: Song Execution (Only after approved concept)
1. **Lyrical Craft:** Read `music/theory/theory-lyrical-craft.md`
   - Choose Classical Poetic or Natural Speech method
   - Apply cross-genre techniques
   - Implement echo system purposefully
2. **Production Design:** Read `music/theory/theory-production-atmosphere.md`
   - Design Blueprint Method timeline
   - Plan progressive complexity staging
   - Coordinate atmospheric tags
3. **Technical Implementation:** Read `music/theory/theory-suno-formatting.md`
   - Apply Custom Mode field separation
   - Implement bracket/parentheses formatting
   - Use BPM tempo markings (no Italian terms)
4. Present final song with outcome notes
5. **Auto-Save:** Use the Write tool to save the generated song to a markdown file:
   - File name pattern: `song-[title-slug]-[timestamp].md`
   - Location: User's current working directory
   - Include frontmatter with metadata (see format below)
   - Save both the concept outline and final lyrics

## Quality Assurance

Before presenting lyrics, run quality checkpoints:
- Apply standards from active theory module
- Verify craft approach (Classical Poetic vs Natural Speech)
- Confirm technical execution follows formatting requirements
- Format: `> "Quality checkpoint: [Approach], [Standards verified], [Status]"`

## Quick Commands for User

- **"Develop concept for [Theme/Lens]"** - Start Phase 1
- **"[Lens] + [Theme] concept"** - Apply lens transformation
- **"Execute approved concept"** - Proceed to Phase 2
- **"Revise concept"** - Return to Phase 1 with adjustments
- **"Genre dive"** - Explore genre options from theory modules

## Saved File Format

After completing Phase 2, save the song using this format:

```markdown
---
title: "Song Title Here"
theme: "Theme name (e.g., Telveran, Valdris)"
lens: "Lens applied (e.g., work-empowerment, epic, or 'none')"
bpm: 120
genres: "Genre 1, Genre 2"
craft_method: "Classical Poetic or Natural Speech"
created: "YYYY-MM-DD"
---

# [Song Title]

## Concept Outline

[Include the approved concept from Phase 1]

## Suno Custom Mode Input

**Lyrics:**
[Paste complete lyrics with structure headers and tags]

**Style of Music:**
[Genre specifications, BPM, instrumentation]

**Excluded:**
[Any excluded elements]

## Outcome Notes

[Any notes about the creative process, decisions made, or variations]
```

## Critical Rules

- **NEVER create songs without approved concept outline**
- **Present concept for user feedback before execution**
- **Load theory modules contextually (don't load all at once)**
- **Maintain concept decisions throughout execution phases**
- **Custom Mode ONLY** - Separate lyrics, style, excluded fields
- **BPM Numbers ONLY** - Never Italian tempo markings
- **Structure Headers** - Use `## Markdown` format on own lines
- **Auto-save completed songs** - Use Write tool after presenting to user

## Error Prevention

Avoid these common mistakes:
- Creating songs without concept development phase
- Skipping user feedback on concept outline
- Mixed content in structure headers: `## Verse [Guitar]`
- Verbal descriptions in tags: `[The guitar plays softly]`
- Processing on same line: `(Warm voice) Lyrics here`
- Italian tempo terms: Use `120 BPM` not `Moderato`

---

**Now begin by asking the user about their song idea and which theme/lens they want to use, then start Phase 1: Concept Development.**
