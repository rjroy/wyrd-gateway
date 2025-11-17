# Write Story Command

## Command Activation

When the user invokes `/story-engine-wyrd:write-story`, activate the unified story creation system with input parsing and workflow routing.

---

## Step 1: Input Parsing and Routing

**CRITICAL:** Analyze the user's input to determine workflow type before proceeding.

### Input Type Detection

Examine the user's input after `/story-engine-wyrd:write-story` to identify one of three types:

**1. RESUME OPERATION** (highest priority)
- **Trigger**: Input starts with "continue" keyword
- **Pattern**: `continue .story-state/[Story]/PLAN.md` or `continue [path-to-plan.md]`
- **Example**: `/write-story continue .story-state/Cyberpunk-Rebellion/PLAN.md`

**2. FILE REFERENCE INPUT**
- **Trigger**: Input contains a valid file path ending in `.md` (but not a resume operation)
- **Pattern**: Path to markdown file (plot outline or novel plan document)
- **Example**: `/write-story cyberpunk-notes.md` or `/write-story /path/to/novel-plan.md`

**3. NATURAL LANGUAGE INPUT** (default)
- **Trigger**: Any input that doesn't match above patterns
- **Pattern**: Descriptive text about story concept
- **Example**: `/write-story A 30+ chapter novel about a cyberpunk world with an anti-heroine who saves society`

### Security Validation

**CRITICAL:** Before processing any file path input, perform security validation:

```bash
# Check for directory traversal attempts
if [input contains ".."] then
    ERROR: "Invalid path: directory traversal not allowed"
    STOP execution
end if

# For file reference input, validate file exists
if [file reference input detected] then
    use Bash tool: test -f [file_path]
    if [file does not exist] then
        ERROR: "File not found: [file_path]"
        STOP execution
    end if
end if
```

### Format Signal Extraction (Natural Language Input Only)

If natural language input is detected, scan for format signals:

**Format Keywords:**
- **Flash Fiction**: "flash", "flash fiction"
- **Short Story**: "short", "short story"
- **Epic**: "epic", "10,000+", "10k+", "10000+"
- **Serialized**: "serialized", "30+ chapter", "chapter-by-chapter", "novel", "30 chapter", "multi-chapter"

**Detection Logic:**
1. Scan input for any format keyword
2. If multiple signals found, prioritize: Serialized > Epic > Short Story > Flash Fiction
3. If "30+ chapter" or "chapter-by-chapter" detected → Serialized
4. If "epic" or "10,000+" detected → Epic
5. If "short" detected → Short Story
6. If "flash" detected → Flash Fiction
7. If no signals detected → Ask user to confirm format

**Format Confirmation:**
If format signal detected, confirm with user:
> "I detected you want to create a **[detected format]** story. Is this correct?"
>
> Options: [Yes] [No - Flash Fiction] [No - Short Story] [No - Epic] [No - Serialized]

If no format signal detected, ask:
> "What story format would you like?"
>
> Options: [Flash Fiction (100-1000 words)] [Short Story (1000-5000 words)] [Epic (10,000+ words)] [Serialized (chapter-by-chapter)]

### Title Sanitization (for Directory Creation)

If creating a new story (not resume operation), sanitize story title for directory naming:

**Sanitization Rules:**
1. Remove special characters except spaces, hyphens, underscores
2. Replace spaces with hyphens
3. Convert to lowercase
4. Limit to 50 characters
5. Remove leading/trailing hyphens

**Example:**
- Input: "The Cyberpunk Rebellion: A Novel of 30+ Chapters!"
- Sanitized: "the-cyberpunk-rebellion-a-novel-of-30-chapte"

### Routing Decision

Based on input type and format, route to appropriate workflow:

**If RESUME OPERATION detected:**
- Extract plan file path from input
- Validate path (no "..", file exists)
- Route to **Resume Workflow** (TASK-012 - placeholder)
- STOP here, do not continue to other workflows

**If FILE REFERENCE INPUT detected:**
- Validate file path (no "..", file exists)
- Read file to determine if it's a complete plan or sparse outline
- Route to **Multi-Agent Workflow (Novel-Length)** (TASK-009 - placeholder)
- STOP here, do not continue to other workflows

**If NATURAL LANGUAGE INPUT detected:**
- Extract format signals and confirm with user
- If format = Flash Fiction OR Short Story:
  - Route to **Legacy Three-Phase Workflow (Short Stories)** (existing implementation below)
- If format = Epic OR Serialized:
  - Route to **Multi-Agent Workflow (Novel-Length)** (TASK-009 - placeholder)
- STOP here after routing

---

## Multi-Agent Workflow (Novel-Length)

**PLACEHOLDER**: This workflow is for Epic and Serialized formats (30+ chapter novels).

**Status**: Implementation planned in TASK-009 (Plan Generation), TASK-010 (Chapter Generation), TASK-011 (Continuity Checkpoints).

**Expected Flow:**
1. Spawn concept-developer agent to generate PLAN.md
2. User approves plan (single approval gate)
3. Spawn character-builder agents for all characters
4. Sequential chapter generation loop:
   - Spawn prose-writer agent for chapter
   - Spawn quality-checker agent after each chapter
   - Run continuity-validator every 3 chapters
5. Final read-through agent reviews complete novel
6. Compilation skill stitches chapters into full novel

**Current Action:**
Display error message to user:
> "Novel-length story generation (Epic and Serialized formats) is under development. This feature will support 30+ chapter novels with multi-agent orchestration, persistent story bible, and session resumption. Please use Flash Fiction or Short Story formats for now, or check back after TASK-009 through TASK-011 are implemented."

---

## Resume Workflow

**PLACEHOLDER**: This workflow handles session resumption from existing `.story-state/` directories.

**Status**: Implementation planned in TASK-012.

**Expected Flow:**
1. Parse plan file path from `continue [path]` command
2. Validate path security (no "..")
3. Read metadata.json to identify last completed chapter
4. Read PLAN.md to understand narrative structure
5. Load all story bible files (characters, world-state, plot-threads)
6. Detect partial chapters and regenerate if needed
7. Continue sequential chapter generation from next chapter

**Current Action:**
Display error message to user:
> "Resume operation is under development. This feature will allow you to continue interrupted story generation sessions by referencing your plan file (e.g., `/write-story continue .story-state/Story/PLAN.md`). Please use the three-phase workflow for complete stories for now, or check back after TASK-012 is implemented."

---

## Legacy Three-Phase Workflow (Short Stories)

**Purpose**: This workflow supports Flash Fiction (100-1000 words) and Short Story (1000-5000 words) formats.

**Status**: Fully implemented. This is the original single-context three-phase workflow.

**Use Cases:**
- Flash Fiction: Single moment, sharp ending, 100-1000 words
- Short Story: Complete arc, focused scope, 1000-5000 words

**Note**: For Epic (10,000+ words) or Serialized (chapter-by-chapter) formats, use the Multi-Agent Workflow above (once implemented).

---

### System Activation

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

### Initial User Interaction

**STEP 3: Gather User Preferences**

Ask the user to select:

1. **World** (required)
   - Available: Telvaren, Valdris, Virelan, Brightvale, Hope's Reach, Trap Streets, Shattered Worlds, Insert Name
   - Ask: "Which story world would you like to use?"

2. **Genre Lens** (optional)
   - Available: Mystery, Romance, Horror, Coming-of-Age
   - Ask: "Would you like to apply a genre lens? (Mystery, Romance, Horror, Coming-of-Age, or None)"

3. **Story Format** (required)
   - Note: Only Flash Fiction and Short Story are handled by this workflow
   - Ask: "Confirming format: Flash Fiction or Short Story?"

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
