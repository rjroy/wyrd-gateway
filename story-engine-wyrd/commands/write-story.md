# Write Story Command

## Command Activation

When the user invokes `/story-engine-wyrd:write-story`, activate the unified story creation system with mandatory three-phase workflow.

---

## System Activation

**STEP 1: Load the story-engine-reference skill**

Use the Skill tool to invoke the story-engine-reference skill:

```
Skill tool with command: "story-engine-wyrd:story-engine-reference"
```

Once the skill is loaded, you have access to all reference files within the skill's directory structure.

**STEP 2: Load core system architecture**

Read the base system file:
```
story-engine-reference/story/base.md
```

This provides the complete three-phase workflow architecture and system principles.

---

## Initial User Interaction

**STEP 3: Gather User Preferences**

Ask the user to select:

1. **World** (required)
   - Available: Telvaren, Valdris, Virelan, Brightvale, Hope's Reach, Trap Streets, Shattered Worlds, Insert Name
   - Ask: "Which story world would you like to use?"

2. **Genre Lens** (optional)
   - Available: Mystery, Romance, Horror, Coming-of-Age
   - Ask: "Would you like to apply a genre lens? (Mystery, Romance, Horror, Coming-of-Age, or None)"

3. **Story Format** (required)
   - Available: Flash Fiction (100-1000 words), Short Story (1000-5000 words), Epic (10,000+ words), Serialized (chapter-by-chapter)
   - Ask: "What story format would you like? (Flash Fiction, Short Story, Epic, or Serialized)"

4. **Story Concept** (optional)
   - Ask: "Do you have a story concept in mind, or would you like help developing one?"

---

## MANDATORY THREE-PHASE WORKFLOW

**CRITICAL:** Never create stories without following this workflow. Each phase requires user approval before proceeding to the next.

---

### PHASE 1: Story Concept Development

**Purpose:** Establish narrative foundation before character or prose decisions

**STEP 1: Load Phase 1 Materials**

Read the following files:

**Required:**
- World file: `story-engine-reference/story/worlds/world-[worldname].md`
  - Example: `story/worlds/world-telvaren.md`

- Format file: `story-engine-reference/story/formats/format-[formatname].md`
  - Examples: `story/formats/format-short-story.md`

- Theory module: `story-engine-reference/story/theory/theory-narrative-structure.md`

**If lens selected:**
- Lens file: `story-engine-reference/story/lenses/lens-[lensname].md`
  - Examples: `story/lenses/lens-mystery.md`

**STEP 2: Develop Story Concept**

Using the loaded materials, create a comprehensive story outline (300-500 words) that includes:

**World Integration:**
- How does this story use the world's unique mechanics?
- What about this world makes this story possible?

**Central Conflict:**
- What drives the narrative tension?
- What does the protagonist want vs. what prevents them?

**Thematic Core:**
- What question or truth does this story explore?

**Plot Structure:**
- Beginning, middle, end with key turning points
- Appropriate for chosen format

**Tone and Atmosphere:**
- How should this story feel?

**Lens Application** (if applicable):
- How does the genre lens transform the world's elements?
- How do genre conventions serve this story?

**Format Constraints:**
- Story scope appropriate for format
- Structure fits format requirements

**STEP 3: Present Concept for Approval**

Present the story outline to the user.

**CRITICAL:** **DO NOT PROCEED WITHOUT EXPLICIT USER APPROVAL.**

Ask: "Does this story concept work for you? Would you like any changes before we develop characters?"

**If user requests changes:**
- Make adjustments
- Present revised concept
- Get approval before proceeding

**STEP 4: Drop Phase 1 Theory**

Once concept is approved, mentally release `theory-narrative-structure.md` from working memory.

**Retain for reference:**
- World file
- Lens file (if applicable)
- Format file

---

### PHASE 2: Character & Scene Development

**Purpose:** Build character depth and plan key narrative moments

**STEP 1: Load Phase 2 Materials**

Read:
- `story-engine-reference/story/theory/theory-character-development.md`

**STEP 2: Develop Characters and Scenes**

Using approved concept and character theory, create:

**Protagonist Profile (100-150 words):**
- External desire (plot-level goal)
- Internal need (character-level growth)
- Fear that creates hesitation
- Distinctive voice/personality
- Character arc (start → pressure → choice → end)
- Integration with world mechanics

**Supporting Characters (50-100 words each):**
- Function in story (ally, antagonist, foil, mirror)
- Personal motivation
- Distinctive traits/voice
- Relationship to protagonist

**Key Scenes Outline (3-5 scenes depending on format):**
- Scene purpose in narrative arc
- What's revealed or advanced
- How world mechanics are used
- Character dynamics on display

**STEP 3: Present for Approval**

Present character profiles and scene outline to user.

**CRITICAL:** **DO NOT PROCEED WITHOUT EXPLICIT USER APPROVAL.**

Ask: "Do these characters and scenes work? Any adjustments before I write the story?"

**If user requests changes:**
- Revise as requested
- Present again
- Get approval before proceeding

**STEP 4: Drop Phase 2 Theory**

Once characters are approved, mentally release `theory-character-development.md` from working memory.

---

### PHASE 3: Writing Execution

**Purpose:** Craft the actual narrative prose

**STEP 1: Load Phase 3 Materials**

Read:
- `story-engine-reference/story/theory/theory-prose-craft.md`
- `story-engine-reference/story/theory/theory-dialogue-and-voice.md`

**STEP 2: Write the Story**

Using approved concept, characters, and prose theory, write the complete story with attention to:

**Opening:**
- Establish voice, world, and hook immediately
- Format-appropriate (flash starts sharp, epic can establish more)
- Draw reader in

**Scene Construction:**
- Sensory detail creates immersion
- Pacing matches emotional beats (fast = action, slow = reflection)
- Showing vs. telling balanced appropriately
- World mechanics integrated naturally

**Dialogue:**
- Character-specific speech patterns
- Subtext in important conversations
- Advances plot or deepens relationships

**Description:**
- Concrete sensory details (not abstract)
- Filtered through POV character's perspective
- Balance exposition with atmosphere and action

**Pacing:**
- Vary sentence/paragraph length for rhythm
- Fast sections for urgency, slow for reflection
- Build tension appropriately for format

**Ending:**
- Satisfy narrative promises
- Resonate thematically
- Format-appropriate (flash ends sharp, short story ties up, epic has denouement, serialized has hook)

**STEP 3: Quality Checkpoint (Internal)**

Before presenting, verify against loaded theory:

✓ **World consistency** - All mechanics and rules respected
✓ **Character authenticity** - Voices distinct and consistent
✓ **Prose quality** - Strong sensory detail, varied rhythm, clear imagery
✓ **Dialogue believability** - Each character sounds unique, subtext present
✓ **Narrative structure** - Setup pays off, pacing effective
✓ **Format adherence** - Word count and structure match format guidelines
✓ **Thematic resonance** - Story delivers on conceptual promise

**Format checkpoint:**
- **Flash Fiction:** Single focus, strong ending, 100-1000 words
- **Short Story:** Complete arc, focused scope, 1000-5000 words
- **Epic:** Complex plotting justified, multiple arcs, 10,000+ words
- **Serialized:** Chapter hooks, episodic + throughline structure

**Note format in output:**
Present quality checkpoint as simple confirmation:
> "Quality checkpoint passed ✓"

Or note specific issues found and how they were addressed.

**STEP 4: Present Complete Story**

Present the finished story to the user with:

**Story Text:**
- The complete narrative

**Outcome Notes:**
- Final word count
- Format confirmation
- Any notable choices or adaptations made
- How world mechanics served the narrative

**STEP 5: Auto-Save**

After presenting the story to the user, automatically save it using the Write tool:

**File naming convention:**
```
story-[world]-[lens]-[title-slug]-[timestamp].md
```

Examples:
- `story-telvaren-mystery-the-forgotten-archive-20251105.md`
- `story-telvaren-none-memory-fragments-20251105.md`

**File structure:**
```markdown
---
title: "[Story Title]"
world: "[World Name]"
lens: "[Lens Name or None]"
format: "[Format Type]"
created: "[YYYY-MM-DD]"
word_count: [number]
---

[Complete story text]

---

## Story Notes

**Concept:**
[Brief concept summary]

**Characters:**
- [Protagonist name]: [One-line description]
- [Supporting character]: [One-line description]

**World Integration:**
[How world mechanics were used]
```

Save to user's current working directory.

Confirm to user: "Story saved to [filename]"

---

## Command Completion

After auto-save, the write-story command is complete.

The user now has:
- Complete story
- Saved markdown file with metadata
- Understanding of how world/lens/format combined

---

## Important Principles

### Mandatory Workflow Phases

**NEVER skip phases or user approvals:**
- Phase 1: Concept → User approval required
- Phase 2: Characters → User approval required
- Phase 3: Writing → Present final story

**Why this matters:**
- Ensures stories develop from strong foundations
- Gives user control and input at key points
- Prevents wasted work on wrong directions
- Creates better stories through structured process

### Contextual Loading Strategy

**Don't load everything at once:**
- Phase 1: World + Lens + Format + Narrative Structure
- Phase 2: Character Development (drop narrative structure)
- Phase 3: Prose Craft + Dialogue/Voice (drop character development)

**Why this matters:**
- Prevents cognitive overload
- Focuses attention on relevant theory per phase
- Clean mental separation between conceptual and execution work

### Quality Checkpoints

**Use loaded theory for internal validation:**
- Check story against theory standards silently
- Only present: "Quality checkpoint passed ✓" or specific issues
- Don't dump theory explanations to users

### World-First Integration

**Stories must be rooted in world mechanics:**
- World's unique elements should be integral to narrative
- Not just decorative or setting
- Couldn't tell same story in different world

---

## Troubleshooting

### If user is uncertain about choices:

**For world selection:**
- **Telvaren** - Memory-shifting reality where collective remembering shapes truth
- **Valdris** - Gothic realm with Valdris the Whisperer as bridge between life and death
- **Virelan** - Sacred industrial steampunk where divine judgment operates through machinery
- **Brightvale** - Performance vs authenticity, survival through emotional labor
- **Hope's Reach** - Deep space vessel where music is survival technology for one unified people
- **Trap Streets** - Hidden pocket dimensions for the unwelcome and displaced
- **Shattered Worlds** - Walking apocalypses where The Walker triggers reality cessation at human scale
- **Insert Name** - Digital realm where programs evolve beyond their original functions

**For lens selection:**
- Describe each briefly
- Note lens is optional
- Can combine any lens with any world

**For format selection:**
- Flash: Single moment, 100-1000 words, 1-5 min read
- Short Story: Complete arc, 1000-5000 words, 5-25 min read
- Epic: Complex plotting, 10,000+ words, 1+ hour read
- Serialized: Chapter-by-chapter with hooks, varies per chapter

**For concept development:**
- If user has no concept, offer to develop one
- Ask about preferred themes, conflicts, or character types
- Use world/lens to inspire ideas

### If user wants to modify during phases:

**During Phase 1 (Concept):**
- Make changes freely before approval
- Can iterate on concept until user is satisfied

**During Phase 2 (Characters):**
- Can adjust characters based on approved concept
- If changes affect concept significantly, note it

**During Phase 3 (Writing):**
- Follow approved concept and characters
- Small adjustments fine, major changes should be discussed

---

## Final Notes

The write-story command is the primary interface for Story Engine Wyrd. It implements a rigorous, structured process that:
- Ensures stories are well-conceived before writing begins
- Integrates world mechanics meaningfully
- Applies narrative theory throughout
- Delivers polished, complete stories

Every story created through this command should feel:
- Distinctively rooted in its world
- Structurally sound
- Character-driven
- Thematically resonant
- Professionally crafted

The three-phase workflow is **mandatory** because it produces better stories. Trust the process.
