---
title: "Building Creative Engines: From Curiosity to a 10-Song Album in 16 Hours"
project: "Wyrd Gateway"
engines: ["music-engine-rowan", "story-engine-wyrd"]
created: "2025-12-03"
purpose: "The practitioner's journey of building AI creative engines and what they made possible"
---

# Building Creative Engines

This is the story of how I built creative engines for Claude Code—and used them to produce a 10-song concept album in about 16 hours.

---

## The Question

Can Claude help me write songs?

Not "write songs for me"—but genuinely assist in the creative process. Could I build something where Claude understood craft theory, respected the creative decisions I wanted to make, and handled the execution I didn't want to do manually?

I decided to find out.

---

## The Approach: Research First, Then Build

I didn't start by writing code or prompts. I started by asking Claude to research.

For the Music Engine:
- "What makes for good lyrics? What's the theory?"
- "What is production design? What elements matter?"
- "What types of song structures exist and when is each appropriate?"

For the Story Engine:
- "What makes prose fiction work? What are the craft principles?"
- "How do you build characters that drive plot rather than being driven by it?"
- "What's the difference between plot and story?"

These sessions generated reference documents—theory files that captured what Claude knew about each domain. Not prompts. Not instructions. Just organized knowledge about craft.

This research-first approach meant the engines would be built on a foundation of explicit theory rather than implicit pattern-matching.

---

## Building the Engines: Spec-Driven Development

With reference documents in hand, I used a Spec-Driven Development process to build each engine:

1. **Specification** — Define what the engine should do, its philosophy, its constraints
2. **Planning** — Break down the implementation approach
3. **Task Breakdown** — Specific implementable units
4. **Implementation** — Build it
5. **Review** — Validate against the spec

This wasn't waterfall perfectionism. It was discipline. Each engine went through multiple iterations, with follow-on passes to add:

- **Sub-agent architecture** — Specialized agents for specialized tasks (lyric-writer, production-designer, prose-writer, etc.)
- **Verbalized Sampling** — The technique that finally cracked the mode collapse problem
- **Reference skills** — A pattern for loading context when needed rather than dumping everything upfront

### The Reference Skill Pattern

Each engine uses a skill to store its reference files. When you invoke the song-writing command, it doesn't load 50 pages of theory into context. Instead, specific sub-agents load what they need when they need it.

The lyric-writer agent loads lyric craft theory. The production-designer loads production theory. Context stays focused. Quality stays high.

### Pre-defined Worlds

Both creative engines share a set of fictional universes:

- **Virelan** — Sacred steampunk theology. Divine machinery, soul-chords, forge metaphors.
- **Valdris** — Gothic mystical. Haunted grandeur, shadow and light.
- **Telveran** — Memory-shifting folk. Songs that remember differently each time.
- **Brightvale** — Performance realm. The eternal show must go on.
- **Hope's Reach** — Space vessel. Distance, longing, stars.
- **The Trap Streets** — Pocket dimensions. Urban liminal spaces.

These worlds provide consistent constraints—aesthetic language, metaphor systems, character archetypes—that paradoxically enable more creative freedom. Like how a sonnet's structure enables rather than constrains the poet.

---

## The Resonance Project: 16 Hours from Concept to Album

With the engines built, I wanted to test the full system. The result was "Resonance"—a 10-song concept album set in Virelan.

### The Starting Concept

I provided the seed:

> "In the world of Virelan where sacred machinery exists to guide you, what is a soul mate, and can it defy logic?"

That's it. A thematic question in a fictional world.

### Phase 1: Story Engine Work

I used the Story Engine to develop the narrative infrastructure:

1. **Plot Outline** — 10 scenes that would answer the thematic question
2. **Character Development** — Two full character sheets using a want/need/fear framework:
   - Tobias Cole: A grief-bearer who thinks he needs purpose but actually needs permission to love again
   - Aveline Holloway: A wanderer who thinks she needs a place to belong but actually needs a person to walk beside
3. **Prose Draft** — ~8,200 words across 10 scenes with alternating POV

The story was complete. Two characters. Ten scenes. A thematic answer that earned its resolution.

### Phase 2: Music Engine Work (Fresh Context)

I deliberately started a fresh context for the music phase. This wasn't accidental—it forced the Music Engine to work from the story as written rather than from accumulated conversation context.

The prompt: "Develop 10 songs for the Resonance story within the Virelan theme."

**It nearly one-shotted all 10 songs.**

Minor tweaks here and there, but the songs emerged almost fully formed. This worked because:

1. The story had already done the hard work of establishing emotional beats
2. The Virelan theme provided consistent metaphors and musical vocabulary
3. The verbalized sampling surfaced genuinely different approaches where needed

Each song came with:
- Suno-formatted lyrics with structure headers
- Production specs (BPM, instrumentation, vocal approach)
- Notes on how it connects to the narrative arc

### Phase 3: Suno Generation

I opened Suno and generated the actual music.

**Friction points:**
- Duet sections were tricky—getting the right voice for specific lines required iteration
- Some generations needed Suno Studio editing to fix vocal assignments
- Honestly, the hardest part was listening. Each song is 3-6 minutes long. Verifying generations worked was time-consuming.

But it worked. Ten songs. Coherent concept album. ~16 hours total.

---

## What Made This Possible

### Story-First Architecture

The prose established character voice, emotional beats, and thematic through-lines before a single lyric was written. The music didn't invent the story—it translated it.

This is why the songs nearly one-shotted. The Music Engine wasn't generating from nothing. It was extracting from something already rich.

### Research-Informed Theory

The engines aren't just prompts. They're built on explicit craft theory—what makes lyrics work, how production serves emotion, why character desire drives plot.

This theory lives in reference files that get loaded contextually, keeping each agent focused on what it needs to know.

### Verbalized Sampling

Instead of asking for one output and hoping it's good, the engines generate distributions—5 candidates with probabilities—then help you select the best fit.

This cracks mode collapse. You see genuine alternatives, not surface variations on the same idea.

### The SDD Discipline

These engines weren't hacked together. They went through specification, planning, implementation, and review. Multiple iterations. Structural integrity.

The discipline shows in the output quality.

---

## The Numbers

| Element | Count |
|---------|-------|
| Development time (engines) | ~6 weeks of evening work |
| Resonance production time | ~16 hours |
| Prose words | ~8,200 |
| Songs | 10 |
| Cover art prompts | 11 |
| Suno generations reviewed | ~40-50 |
| Final album runtime | ~45 minutes |

---

## What I Learned

1. **Research before building.** Having Claude articulate craft theory before building systems on that craft produced better results than just prompting for outputs.

2. **Fresh context is a feature.** Starting the music phase fresh forced the engine to work from the artifact (the story) rather than accumulated conversation state.

3. **Story-first pays off.** The songs were easy because the story was complete. Don't skip the foundation.

4. **Verbalized sampling is necessary for creative work.** Without it, you get five variations on the same idea. With it, you get genuine alternatives.

5. **The hardest part is verification.** Writing 10 songs took less time than listening to the generations to verify they worked.

6. **Constraints enable creativity.** Virelan's sacred industrial metaphors generated imagery for 10 songs without repetition. The frame shapes the art.

---

## The Engines Today

Two creative engines for Claude Code:

- **Music Engine of Rowan** — For song creation with Suno formatting
- **Story Engine of Wyrd** — For prose fiction with verbalized sampling

They prove that AI-assisted creativity can work—not by replacing human judgment, but by doing research, understanding theory, and handling execution while keeping creative decisions where they belong.

The engines continue to turn.

---

*For technical architecture details, see [building-the-engines.md](./building-the-engines.md).*

*For the Resonance project breakdown, see [build-process-resonance.md](./build-process-resonance.md).*
