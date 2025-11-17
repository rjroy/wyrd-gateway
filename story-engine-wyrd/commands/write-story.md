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

**Purpose**: Generate Epic and Serialized format stories (30+ chapter novels) using multi-agent orchestration with persistent story bible.

**Triggered by**: TASK-008 routing for Epic/Serialized formats or file reference input

**Status**: Plan generation implemented (TASK-009). Chapter generation (TASK-010) and continuity validation (TASK-011) are planned.

---

### Step 1: Initialize Story Bible Directory

Before spawning the concept-developer agent, initialize the `.story-state/` directory structure to hold the plan and all subsequent story files.

**Directory Initialization Process:**

1. **Extract story title from user input**:
   - For natural language: Extract title from description (e.g., "A 30+ chapter novel about cyberpunk rebellion" → "Cyberpunk Rebellion")
   - For file reference: Read file to extract title, or derive from filename
   - Ask user to confirm/provide title if unclear: "What should we call this story?"

2. **Sanitize story title for directory creation** (5-step algorithm from story-bible-init.md):

   ```
   Step 1: Security check - reject if title contains ".."
   ERROR if detected: "Invalid path: directory traversal not allowed"
   STOP execution

   Step 2: Remove special characters (keep only alphanumeric, spaces, hyphens, underscores)
   Remove: !@#$%^&*()[]{}+=|\\:;"'<>,?/

   Step 3: Replace spaces with hyphens

   Step 4: Remove consecutive hyphens (replace "-+" with single "-")

   Step 5: Remove leading/trailing hyphens, limit to 100 characters
   ```

   **Example**: "The Cyberpunk Rebellion!" → "The-Cyberpunk-Rebellion"

3. **Check for existing directory**:
   - Use Bash tool: `test -d .story-state/[Sanitized-Title]`
   - If directory exists:
     ```
     ERROR: "Story directory already exists: .story-state/[Sanitized-Title]

     Use resume command to continue existing story:
     /write-story continue .story-state/[Sanitized-Title]/PLAN.md

     Or choose a different story title."
     ```
     STOP execution

4. **Create directory structure** using Bash tool:
   ```bash
   mkdir -p .story-state/[Sanitized-Title]/{characters,world-state,plot-threads,chapters}
   ```

   Verify creation succeeded before proceeding.

5. **Initialize metadata.json** using Write tool:

   Create `.story-state/[Sanitized-Title]/metadata.json` with:
   ```json
   {
     "story_title": "[Sanitized Title]",
     "format": "not_specified",
     "total_chapters": 0,
     "completed_chapters": 0,
     "current_status": "in_progress",
     "last_session": "[ISO date YYYY-MM-DD]",
     "created": "[ISO date YYYY-MM-DD]",
     "continuity_checkpoints": [],
     "quality_issues_found": 0,
     "quality_issues_resolved": 0,
     "partial_chapters": [],
     "generation_notes": []
   }
   ```

6. **Initialize quality-rubrics.md** using Write tool:

   Create `.story-state/[Sanitized-Title]/quality-rubrics.md` with default 6-category template from story-bible-init.md (World Consistency, Character Voice, Prose Clarity, Dialogue Authenticity, Plot Logic, Thematic Alignment).

**Error Handling**:
- If directory creation fails: Remove partial structure, report filesystem error, abort
- If file writes fail: Remove entire `.story-state/[Sanitized-Title]/` directory, report error, abort

**After successful initialization**: Proceed to Step 2 (spawn concept-developer agent)

---

### Step 2: Spawn Concept Developer Agent

Now that the story bible directory exists, spawn the concept-developer agent to generate the master plan.

**Agent Invocation** using Task tool:

```
Task tool parameters:
- subagent_type: "story-engine-wyrd:concept-developer"
- description: "Generate story plan from user input"
- prompt: "You are the concept-developer agent creating a novel plan.

User Input: [paste user's natural language description or file reference]

[If file reference provided, include:]
File Content: [read and paste the file content here]

[If user specified world:]
World: [world name - e.g., Telvaren, Valdris, Original]

[If user specified lens:]
Lens: [lens name - e.g., Mystery, Romance, None]

[If format confirmed:]
Format: [Epic or Serialized]

Generate PLAN.md following the schema in story-engine-wyrd/docs/story-bible-schema.md.

Output to: .story-state/[Sanitized-Title]/PLAN.md

You must:
1. Load story-engine-reference skill to access theory modules
2. Load narrative-structure theory for plot development
3. Load world/lens files if specified
4. Fill gaps intelligently if user input is sparse (generate supporting cast, antagonist, world mechanics, act structure)
5. Question contradictions explicitly and wait for user resolution before generating PLAN.md
6. Generate complete PLAN.md with:
   - Valid YAML frontmatter (title, world, lens, format, created, total_chapters, part_structure, version)
   - Story Concept section (500-2000 words covering conflict, characters, world mechanics, themes)
   - Character Summary section (brief overview of main characters)
   - Chapter Summaries for ALL chapters with 5 required fields each:
     * Purpose (role in narrative arc)
     * Events (key plot beats)
     * Character Arcs (development moments)
     * Plot Threads (which threads introduced/advanced/resolved)
     * Word Count Target (e.g., 3000-4000)

Follow the concept-developer agent definition at story-engine-wyrd/agents/concept-developer.md for complete instructions."
```

**Wait for agent completion**. The concept-developer agent will:
- Load theory modules contextually
- Read any file references provided
- Fill gaps in sparse user input
- Question contradictions if found (agent will pause and wait for user response)
- Generate complete PLAN.md file
- Write PLAN.md to `.story-state/[Sanitized-Title]/PLAN.md`

**Agent Output Location**: `.story-state/[Sanitized-Title]/PLAN.md`

**After agent completes**: Proceed to Step 3 (present plan to user)

---

### Step 3: Present Plan for User Approval

Read the generated PLAN.md and present it to the user for approval. This is the single approval gate before chapter generation begins (per REQ-F-31).

**Read PLAN.md** using Read tool:
```
Read: .story-state/[Sanitized-Title]/PLAN.md
```

**Extract key information**:
- Title (from frontmatter)
- World and lens (from frontmatter)
- Total chapters (from frontmatter)
- Story Concept section (full text)
- Character Summary section (full list)
- Chapter Summaries (all chapters - may be long, consider showing first 5 chapters + summary of remaining)

**Present to user**:

```
Plan Generated ✓

I've created a complete story plan for "[Title]" - a [total_chapters]-chapter [format] novel.

World: [world name]
Lens: [lens name or None]
Total Chapters: [number]

Story Concept:
[Story Concept section from PLAN.md - show in full or summarize if very long]

Main Characters:
[Character Summary section from PLAN.md]

Chapter Structure:
[Show first 3-5 chapter summaries with all 5 fields]
[If many chapters, summarize middle/end: "Chapters 6-25 cover the escalation...", "Chapters 26-30 bring the resolution..."]

---

Does this story plan work for you?

Options:
[Approve] - Begin chapter generation with this plan
[Request Changes] - Tell me what you'd like to adjust
[View Full Plan] - See all chapter summaries in detail
[Cancel] - Stop and don't save this plan
```

**Wait for user response**.

---

### Step 4: Handle Approval Loop

Based on user's response to plan presentation:

**If user selects "Approve"**:
- Proceed to Step 5 (save approved plan and update metadata)

**If user selects "Request Changes"**:
1. Ask user: "What would you like to change about the plan?"
2. Wait for user description of requested changes
3. Re-spawn concept-developer agent with modification instructions:
   ```
   Task tool parameters:
   - subagent_type: "story-engine-wyrd:concept-developer"
   - description: "Revise story plan based on user feedback"
   - prompt: "You are the concept-developer agent revising an existing plan.

   Original Plan Location: .story-state/[Sanitized-Title]/PLAN.md

   Read the existing plan and apply these user-requested changes:
   [paste user's change description]

   Revise the plan while maintaining:
   - Overall narrative coherence
   - Character consistency
   - World mechanics integrity
   - Chapter count and structure (unless user requested changes to these)

   Update PLAN.md with revised content. Increment version number in frontmatter (e.g., 1.0.0 → 1.1.0).

   Output to: .story-state/[Sanitized-Title]/PLAN.md (overwrite existing)"
   ```
4. Wait for agent to complete revision
5. Read updated PLAN.md
6. Return to Step 3 (present revised plan to user for approval)
7. **Repeat approval loop** until user approves or cancels

**If user selects "View Full Plan"**:
1. Display complete PLAN.md content (all chapter summaries)
2. Return to approval question (Approve/Request Changes/Cancel options)

**If user selects "Cancel"**:
1. Inform user: "Plan generation cancelled. The .story-state/[Sanitized-Title]/ directory has been created but contains only the unapproved plan. You can resume later by running the same command."
2. STOP execution, do not proceed to chapter generation

**Critical**: Do NOT proceed to chapter generation (Step 5) until user explicitly approves the plan.

---

### Step 5: Save Approved Plan and Update Metadata

Once user approves the plan, finalize the story bible initialization:

**1. Update metadata.json** with plan details using Write tool:

Read current metadata.json, then update with plan information:

```json
{
  "story_title": "[from PLAN.md frontmatter title]",
  "format": "[from PLAN.md frontmatter format]",
  "total_chapters": [from PLAN.md frontmatter total_chapters - integer],
  "completed_chapters": 0,
  "current_status": "plan_approved",
  "last_session": "[ISO date YYYY-MM-DD]",
  "created": "[keep original created date]",
  "plan_approved_at": "[ISO date YYYY-MM-DD - NEW FIELD]",
  "continuity_checkpoints": [],
  "quality_issues_found": 0,
  "quality_issues_resolved": 0,
  "partial_chapters": [],
  "generation_notes": []
}
```

Key changes:
- Set `format` from PLAN.md
- Set `total_chapters` from PLAN.md
- Set `current_status` to `"plan_approved"`
- Add `plan_approved_at` timestamp

**2. Confirm plan approval to user**:

```
Plan Approved ✓

Your story plan has been saved to:
.story-state/[Sanitized-Title]/PLAN.md

Story bible initialized with:
- Master plan ([total_chapters] chapters)
- Quality rubrics
- Directory structure for characters, world state, plot threads, and chapters

---

Next Steps (TASK-010 - Not Yet Implemented):
- Character building phase (generate character profiles from plan)
- Chapter generation loop (sequential generation with quality checks)
- Continuity validation (every 3 chapters)

Current Status: Plan approved and ready for chapter generation.
Chapter generation will be available after TASK-010 implementation.
```

**3. STOP execution** at this point.

**Rationale**: TASK-009's scope is plan generation and approval only. Chapter generation is TASK-010's responsibility. Do not attempt to proceed to character building or chapter writing yet.

---

### Step 6: Proceed to Chapter Generation

**PLACEHOLDER**: This step will be implemented in TASK-010.

**Planned Workflow**:
1. Spawn character-builder agents for all characters listed in PLAN.md
2. Sequential chapter generation loop:
   - For each chapter (1 to total_chapters):
     - Spawn prose-writer agent with chapter number and context
     - Spawn quality-checker agent to validate chapter
     - If quality check fails, regenerate chapter with constraint instructions
     - Save chapter to `.story-state/[Title]/chapters/chapter-NN.md`
     - Update metadata.json completed_chapters count
     - Run continuity-validator every 3 chapters
3. Final read-through agent reviews complete novel
4. Compilation skill generates full novel document

**Current Action** (if this step is reached before TASK-010 completed):
```
ERROR: Chapter generation not yet implemented.

Your story plan is approved and saved. Chapter generation (TASK-010) will be available after implementation.

You can view your plan at:
.story-state/[Sanitized-Title]/PLAN.md

Or manually edit the plan file before chapter generation becomes available.
```

STOP execution.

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
