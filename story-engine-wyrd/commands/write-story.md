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
     "continuity_issues_found": 0,
     "continuity_issues_resolved": 0,
     "quality_issues_found": 0,
     "quality_issues_resolved": 0,
     "partial_chapters": [],
     "generation_notes": []
   }
   ```

6. **Initialize quality-rubrics.md** using Write tool:

   Create `.story-state/[Sanitized-Title]/quality-rubrics.md` with default 6-category template from story-bible-init.md (World Consistency, Character Voice, Prose Clarity, Dialogue Authenticity, Plot Logic, Thematic Alignment).

**Error Handling (REQ-F-47)**:

**Directory Creation Failure**:
```bash
# After mkdir command, verify success
if [ ! -d .story-state/[Sanitized-Title]/characters ]; then
    ERROR: "Directory creation failed: .story-state/[Sanitized-Title]/

    Possible causes:
    - Insufficient disk space
    - Permission denied
    - Filesystem error

    Please check disk space and permissions before retrying."

    # Cleanup partial structure
    rm -rf .story-state/[Sanitized-Title]/
    STOP execution
end if
```

**File Write Failure (metadata.json and quality-rubrics.md)**:

After each Write tool invocation:
```bash
# Verify file exists and has content
test -f .story-state/[Sanitized-Title]/metadata.json && test -s .story-state/[Sanitized-Title]/metadata.json

if write FAILED:
    ERROR: "File write failed: .story-state/[Sanitized-Title]/metadata.json

    Diagnostic Information:
    - File path: .story-state/[Sanitized-Title]/metadata.json
    - Expected size: ~400 bytes
    - Error: [error message from Write tool or filesystem]

    Possible causes:
    - Disk full (check available space)
    - Permission denied
    - Filesystem I/O error

    The in-memory content is preserved. Options:
    [Retry Write] - Attempt to write file again
    [Save to Alternate Location] - Write to different directory
    [Cancel] - Stop initialization and cleanup"

    Wait for user choice

    If "Retry Write": Attempt Write tool again
    If "Save to Alternate Location": Ask for new path, attempt write there
    If "Cancel": Remove .story-state/[Sanitized-Title]/ directory, STOP execution
end if
```

Apply same verification pattern to quality-rubrics.md write operation.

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

**Agent Spawn Failure Handling (REQ-F-45)**:

If Task tool invocation fails when spawning concept-developer:

1. **Log error and retry once**:
   ```
   ERROR: concept-developer agent spawn failed.

   Error: [error message from Task tool]

   Retrying agent invocation (Attempt 2 of 2)...
   ```

   Retry Task tool invocation with identical parameters.

2. **If second failure occurs**:
   ```
   ERROR: concept-developer agent spawn failed twice.

   Diagnostic Information:
   - Agent type: concept-developer
   - Story directory: .story-state/[Sanitized-Title]/
   - Task: Generate PLAN.md from user input
   - Error: [error message from second attempt]
   - User input provided: [show first 100 chars of user description]

   This is a critical failure. The concept-developer agent is required to create the story plan.

   Options:
   [Retry Manually] - I'll attempt to invoke the agent with simplified parameters
   [Create Plan Manually] - I'll guide you through creating PLAN.md manually (advanced)
   [Cancel Generation] - Stop and clean up .story-state/ directory

   What would you like to do?
   ```

   Handle user choice:
   - **Retry Manually**: Attempt Task tool again (potentially with reduced context)
   - **Create Plan Manually**: Guide user through PLAN.md schema (fallback option)
   - **Cancel Generation**: Remove `.story-state/[Sanitized-Title]/` directory, STOP execution

**After agent completes**: Verify PLAN.md was created, then proceed to Step 3 (present plan to user)

---

### Step 3: Present Plan for User Approval

Read the generated PLAN.md and present it to the user for approval. This is the single approval gate before chapter generation begins (per REQ-F-31).

**Read PLAN.md** using Read tool:
```
Read: .story-state/[Sanitized-Title]/PLAN.md
```

**Validate YAML Frontmatter (REQ-F-46, REQ-F-48)**:

After reading PLAN.md, validate frontmatter structure:

```
1. PARSE frontmatter between --- delimiters

IF frontmatter parsing fails:
    ERROR: "Corrupted YAML frontmatter in PLAN.md

    File: .story-state/[Sanitized-Title]/PLAN.md
    Error: [YAML parsing error with line number if available]

    The PLAN.md file has invalid YAML syntax in its frontmatter section.

    This may have occurred due to:
    - Manual editing with syntax errors
    - File corruption
    - Incomplete agent write operation

    Options:
    [View File] - Show me the raw file content to identify the issue
    [Regenerate Plan] - Delete corrupted PLAN.md and restart concept-developer agent
    [Edit Manually] - I'll fix the YAML syntax myself
    [Cancel] - Stop generation

    What would you like to do?"

    Wait for user choice and handle accordingly
    STOP if cannot recover valid PLAN.md
end if

2. VALIDATE required frontmatter fields:

Required fields: title, world, lens, format, created, total_chapters, version

For each required field:
    IF field is missing:
        WARNING: "PLAN.md missing required field '[field_name]'

        Using default value: [default]"

        Set default:
        - title: "Untitled Story"
        - world: "Original"
        - lens: "None"
        - format: "Serialized"
        - total_chapters: 30
        - created: [current date]
        - version: "1.0.0"
    end if

    IF field type is incorrect (e.g., total_chapters is string not integer):
        WARNING: "Field '[field_name]' has incorrect type

        Expected: [type]
        Found: [actual type]

        Attempting conversion..."

        Try to convert value to expected type
        If conversion fails: Use default value
    end if
end for
```

**Extract key information**:
- Title (from frontmatter, validated)
- World and lens (from frontmatter, validated)
- Total chapters (from frontmatter, validated as integer)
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
  "continuity_issues_found": 0,
  "continuity_issues_resolved": 0,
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

**File Write Failure Handling (REQ-F-47)**:

After Write tool invocation for metadata.json:
```bash
# Verify write succeeded
test -f .story-state/[Sanitized-Title]/metadata.json && test -s .story-state/[Sanitized-Title]/metadata.json

IF write FAILED:
    ERROR: "metadata.json write failed

    Diagnostic Information:
    - File path: .story-state/[Sanitized-Title]/metadata.json
    - Operation: Update with approved plan details
    - Error: [error message from filesystem]

    The approved plan data is preserved in memory.

    Options:
    [Retry Write] - Attempt to write metadata.json again
    [Continue Without Update] - Keep old metadata.json (may cause inconsistencies)
    [Cancel] - Stop generation

    What would you like to do?"

    Handle user choice
    If retry fails again: Escalate to user with filesystem diagnostics
end if
```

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

### Step 6: Character Building Phase

Before generating any chapters, build character profiles for all characters mentioned in the PLAN.md Character Summary section.

**Character Identification Process**:

1. **Read PLAN.md Character Summary section**:
   ```
   Read: .story-state/[Sanitized-Title]/PLAN.md
   ```
   Extract Character Summary section to identify all major characters

2. **Categorize characters**:
   - Protagonist (usually 1, occasionally 2 for dual-protagonist stories)
   - Antagonist (usually 1, may have multiple antagonistic forces)
   - Supporting characters (mentors, allies, obstacles, foils)

3. **Extract story title from frontmatter** (for character file naming):
   ```
   story_title: [from PLAN.md frontmatter]
   ```

**Sequential Character Building**:

For each character identified in Character Summary:

**Spawn character-builder agent** using Task tool:

```
Task tool parameters:
- subagent_type: "story-engine-wyrd:character-builder"
- description: "Generate character profile for [Character Name] ([role])"
- prompt: "You are the character-builder agent creating a character profile.

Character to Build:
- Name: [Character Name from Character Summary]
- Role: [protagonist/antagonist/supporting]

Story Context:
- Story directory: .story-state/[Sanitized-Title]/
- PLAN.md location: .story-state/[Sanitized-Title]/PLAN.md

Requirements:
1. Load story-engine-reference skill to access character-development theory
2. Read PLAN.md for:
   - Character Summary section (overview of this character)
   - Story Concept section (themes, world mechanics, conflict)
   - Chapter Summaries (identify all chapters where character appears)
   - World/lens from frontmatter (for world-specific voice/appearance traits)
3. Generate complete character profile following character schema:
   - Valid YAML frontmatter (name, role, created, last_updated)
   - Core Traits section (External Desire, Internal Need, Fear, Distinctive Voice)
   - Physical Description section (minimum 100 words, MUST include hair color, eye color, age)
   - Character Arc section (Start, Pressure, Choice, End)
   - Relationships section (connections to other characters)
   - Scenes Featuring This Character (list ALL chapters where character appears)
4. Output to: .story-state/[Sanitized-Title]/characters/[role]-[character-name].md

Follow the character-builder agent definition at story-engine-wyrd/agents/character-builder.md for complete instructions."
```

**Wait for agent completion** before proceeding to next character.

**Character file output location**: `.story-state/[Sanitized-Title]/characters/[role]-[character-name].md`

**Example file names**:
- `protagonist-aria-kestrel.md`
- `antagonist-maren-voss.md`
- `supporting-theron.md`

**Agent Spawn Failure and File Validation (REQ-F-45, REQ-F-47)**:

After each character-builder Task tool invocation:

1. **Check if Task tool invocation succeeded**:
   ```
   IF Task tool returns error (agent spawn failed):
       ERROR: "character-builder agent spawn failed for [Character Name]

       Error: [error message from Task tool]

       Retrying agent invocation (Attempt 2 of 2)..."

       Retry Task tool with identical parameters

       IF second attempt also fails:
           ERROR: "character-builder agent spawn failed twice for [Character Name]

           Diagnostic Information:
           - Agent type: character-builder
           - Character: [Character Name] ([role])
           - Story directory: .story-state/[Sanitized-Title]/
           - Error: [error message from second attempt]

           Options:
           [Skip Character] - Continue without this character file (may affect prose quality)
           [Retry Manually] - I'll attempt agent invocation with simplified parameters
           [Cancel Generation] - Stop character building phase

           What would you like to do?"

           Handle user choice
       end if
   end if
   ```

2. **Verify character file was created** (even if agent claims success):
   ```bash
   test -f .story-state/[Sanitized-Title]/characters/[role]-[character-name].md
   ```

   ```
   IF file does not exist:
       WARNING: "character-builder agent completed but character file not found

       File expected: .story-state/[Sanitized-Title]/characters/[role]-[character-name].md
       File status: Not found

       This may indicate:
       - Agent write operation failed
       - File path mismatch in agent output
       - Filesystem error during write

       Retrying character-builder invocation (Attempt 2 of 2)..."

       Retry Task tool invocation once

       IF file still doesn't exist after retry:
           "Character file creation failed after retry.

           Options:
           [Skip Character] - Continue without [Character Name] profile
           [Create Manually] - I'll help you create a minimal character file
           [Cancel] - Stop character building phase

           What would you like to do?"

           Handle user choice:
           - If "Skip Character": Continue to next character, note in generation_notes
           - If "Create Manually": Guide user through minimal character profile creation
           - If "Cancel": STOP execution
       end if
   end if
   ```

3. **Validate character file YAML frontmatter (REQ-F-46, REQ-F-48)**:
   ```
   Read character file and parse frontmatter

   IF frontmatter parsing fails:
       WARNING: "Character file has corrupted YAML frontmatter

       File: .story-state/[Sanitized-Title]/characters/[role]-[character-name].md
       Error: [YAML parse error with line number]

       Options:
       [Regenerate] - Delete file and retry character-builder agent
       [Fix Manually] - I'll show you the file to edit
       [Skip Character] - Continue with corrupted file (may cause issues)

       What would you like to do?"

       Handle user choice
   end if

   Required frontmatter fields: name, role, created, last_updated
   If fields missing: Use defaults and log warning
   ```

**After all characters built**:
```
Character Building Complete ✓

Generated character profiles for:
- [Character 1 name] (protagonist)
- [Character 2 name] (antagonist)
- [Character 3 name] (supporting)
[...list all characters]

Character files saved to: .story-state/[Sanitized-Title]/characters/

Proceeding to chapter generation phase...
```

Continue to Step 7.

---

### Step 7: Sequential Chapter Generation Loop

Generate chapters sequentially from 1 to total_chapters (from PLAN.md frontmatter). Each chapter undergoes prose generation → quality validation → save (or retry if validation fails).

**Read PLAN.md for chapter count**:
```
Read: .story-state/[Sanitized-Title]/PLAN.md frontmatter
Extract: total_chapters (integer)
Extract: part_structure (optional, e.g., "3-act" or None)
```

**Initialize loop counter**: `current_chapter = 1`

**FOR each chapter from 1 to total_chapters**:

---

#### 7.1: Spawn Prose Writer Agent

**Agent Invocation** using Task tool:

```
Task tool parameters:
- subagent_type: "story-engine-wyrd:prose-writer"
- description: "Generate prose for Chapter [current_chapter]"
- prompt: "You are the prose-writer agent generating chapter prose.

Chapter to Generate: [current_chapter]
Story directory: .story-state/[Sanitized-Title]/

Context Files to Read:
1. PLAN.md: .story-state/[Sanitized-Title]/PLAN.md
   - Read frontmatter for world, lens, format
   - Read Story Concept section
   - Read Chapter [current_chapter] summary (extract all 5 fields: Purpose, Events, Character Arcs, Plot Threads, Word Count Target)

2. Character files: .story-state/[Sanitized-Title]/characters/*.md
   - Read ALL character files for voice consistency and physical descriptions

3. Previous chapters: .story-state/[Sanitized-Title]/chapters/
   - Read last 3 chapters for narrative continuity:
     [If current_chapter == 1]: No previous chapters (this is Chapter 1)
     [If current_chapter == 2]: Read chapter-01.md only
     [If current_chapter == 3]: Read chapter-01.md, chapter-02.md
     [If current_chapter >= 4]: Read chapter-[current_chapter-3].md, chapter-[current_chapter-2].md, chapter-[current_chapter-1].md

4. World-state files (if needed):
   - .story-state/[Sanitized-Title]/world-state/mechanics.md
   - .story-state/[Sanitized-Title]/world-state/locations.md

Requirements:
1. Load story-engine-reference skill to access theory modules:
   - theory-prose-craft.md (narrative voice, scene construction, pacing, description)
   - theory-dialogue-and-voice.md (character dialogue, subtext, authenticity)
   - world-[name].md (if world specified in PLAN.md)
   - lens-[name].md (if lens specified in PLAN.md)

2. Generate prose following Chapter [current_chapter] summary from PLAN.md:
   - Cover all Events
   - Reflect Character Arcs
   - Advance/introduce Plot Threads
   - Target Word Count: [from PLAN.md chapter summary]
   - Serve Purpose: [from PLAN.md chapter summary - setup/escalation/climax/resolution]

3. Maintain consistency:
   - Dialogue matches character files Distinctive Voice specifications
   - Physical descriptions match character files Physical Description details
   - Narrative continuity with previous chapters
   - World mechanics follow established rules

4. Chapter length:
   - Target word count from PLAN.md chapter summary
   - Flag if exceeds 10,000 words (REQ-F-54) but do NOT artificially limit

5. Output frontmatter:
   chapter_number: [current_chapter]
   chapter_title: [from PLAN.md chapter summary]
   word_count: [actual count of generated prose]
   target_word_count: [from PLAN.md chapter summary]
   generated: [current date YYYY-MM-DD]
   quality_checked: false
   status: 'complete'

6. Output location:
   [If part_structure exists]: .story-state/[Sanitized-Title]/chapters/part-[N]/chapter-[current_chapter formatted as 2-digit].md
   [If flat structure]: .story-state/[Sanitized-Title]/chapters/chapter-[current_chapter formatted as 2-digit].md

Follow the prose-writer agent definition at story-engine-wyrd/agents/prose-writer.md for complete instructions."
```

**Wait for prose-writer agent completion**.

**Expected output**: Chapter file created at `.story-state/[Sanitized-Title]/chapters/chapter-[NN].md`

**Agent Spawn Failure Handling (REQ-F-45)**:

If Task tool invocation fails when spawning prose-writer:

1. **Log error and retry once**:
   ```
   ERROR: prose-writer agent spawn failed for Chapter [current_chapter]

   Error: [error message from Task tool]

   Retrying agent invocation (Attempt 2 of 2)...
   ```

   Retry Task tool invocation with identical parameters.

2. **If second failure occurs**:
   ```
   ERROR: prose-writer agent spawn failed twice for Chapter [current_chapter]

   Diagnostic Information:
   - Agent type: prose-writer
   - Chapter number: [current_chapter]
   - Story directory: .story-state/[Sanitized-Title]/
   - Task: Generate prose from Chapter [current_chapter] summary
   - Error: [error message from second attempt]

   Options:
   [Retry Manually] - I'll attempt simplified agent invocation
   [Skip Chapter] - Mark chapter [current_chapter] incomplete, continue to next chapter
   [Save Progress and Exit] - Save current state, resume later
   [Cancel Generation] - Stop chapter generation entirely

   What would you like to do?
   ```

   Handle user choice:
   - **Retry Manually**: Attempt Task tool with reduced context (fewer previous chapters)
   - **Skip Chapter**: Add [current_chapter] to partial_chapters in metadata.json, continue loop
   - **Save Progress and Exit**: Update metadata.json, display resume command, STOP execution
   - **Cancel Generation**: Update metadata.json with final state, STOP execution

**Validation after prose generation**:

1. **Check chapter file exists (REQ-F-53)**:
   ```bash
   test -f .story-state/[Sanitized-Title]/chapters/chapter-[NN].md
   ```

   ```
   IF file doesn't exist:
       ERROR: "prose-writer agent completed but chapter file not found

       File expected: .story-state/[Sanitized-Title]/chapters/chapter-[NN].md
       File status: Not found

       This may indicate:
       - Agent write operation failed (REQ-F-47)
       - File path mismatch
       - Filesystem error during write

       Retrying prose-writer invocation (Attempt 2 of 2)..."

       Retry Task tool invocation once

       IF file still doesn't exist after retry:
           "Chapter file write failed after retry.

           Marking Chapter [current_chapter] as incomplete in metadata.json (REQ-F-53)"

           Update metadata.json:
           - Add current_chapter to partial_chapters array
           - Add to generation_notes: "Chapter [current_chapter] write failed - marked for retry on resume"

           "Options:
           [Continue to Next Chapter] - Mark incomplete, retry on resume
           [Save and Exit] - Stop generation, resume in new session
           [Cancel Generation] - Stop entirely

           What would you like to do?"

           Handle user choice
       end if
   end if
   ```

2. **Read chapter file to check for empty content (REQ-F-50)**:
   ```
   Read: .story-state/[Sanitized-Title]/chapters/chapter-[NN].md
   Extract: word_count from frontmatter
   ```
   If word_count < 100 → Handle empty chapter generation (see Step 7.6 Error Handling)

3. **Check for 10k word flag**:
   If word_count > 10,000 → Display warning to user per REQ-F-54:
   ```
   WARNING: Chapter [current_chapter] exceeds 10,000 word cap (actual: [word_count] words).

   This may strain context limits for subsequent chapters.

   Options:
   [Accept chapter as-is] - Continue with long chapter (override cap)
   [Revise to condense] - Regenerate chapter with word reduction constraint
   [Split into two chapters] - Divide chapter into [N]a and [N]b

   What would you like to do?
   ```
   Wait for user choice and handle accordingly.

Continue to Step 7.2.

---

#### 7.2: Spawn Quality Checker Agent

**Agent Invocation** using Task tool:

```
Task tool parameters:
- subagent_type: "story-engine-wyrd:quality-checker"
- description: "Validate Chapter [current_chapter] quality"
- prompt: "You are the quality-checker agent validating chapter prose.

Chapter to Validate: [current_chapter]
Story directory: .story-state/[Sanitized-Title]/
Chapter file: .story-state/[Sanitized-Title]/chapters/chapter-[current_chapter formatted as 2-digit].md

Context Files to Read:
1. quality-rubrics.md: .story-state/[Sanitized-Title]/quality-rubrics.md
   - Extract all 30 checklist items (6 categories × 5 items each)

2. Chapter file: [chapter file path as specified above]
   - Extract frontmatter and prose body for validation

3. Character files: .story-state/[Sanitized-Title]/characters/*.md
   - Identify all characters appearing in chapter prose
   - Read their character files for voice/physical consistency checks

4. World-state files: .story-state/[Sanitized-Title]/world-state/
   - mechanics.md (for world consistency validation)
   - locations.md (if chapter visits specific locations)
   - timeline.md (if chapter has time-sensitive elements)

5. Previous chapters (for plot logic and continuity):
   [If current_chapter >= 2]: Read last 3 chapters (or fewer if current_chapter < 4)
   [If current_chapter == 1]: No previous chapters to validate against

6. PLAN.md: .story-state/[Sanitized-Title]/PLAN.md
   - Read Story Concept section for central themes
   - Read Chapter [current_chapter] summary for expected content (Purpose, Events, Character Arcs, Plot Threads)

Validation Requirements:
1. Validate against all 6 quality categories per REQ-F-23:
   - World Consistency (5 checks)
   - Character Voice (5 checks)
   - Prose Clarity (5 checks)
   - Dialogue Authenticity (5 checks)
   - Plot Logic (5 checks)
   - Thematic Alignment (5 checks)

2. For each failed check, provide:
   - Specific line reference (e.g., 'Line 234')
   - Exact issue description
   - Comparison to established context (character file, world-state, previous chapter)
   - Suggested fix (optional but helpful)

3. Pass/Fail Decision Logic:
   - Category PASS if ≥4 of 5 checks pass
   - Category FAIL if ≤3 of 5 checks pass
   - Overall PASS if ALL 6 categories pass
   - Overall FAIL if ANY category fails

4. Output validation report with:
   - Categories Passed: [X]/6
   - Total Checks Passed: [Y]/30
   - Overall Result: PASS or FAIL
   - Detailed findings for each category
   - Specific line references for all failures

5. Update chapter file frontmatter:
   [If PASS]: Set quality_checked: true
   [If FAIL]: Set status: 'revision_needed', keep quality_checked: false

Follow the quality-checker agent definition at story-engine-wyrd/agents/quality-checker.md for complete instructions."
```

**Wait for quality-checker agent completion**.

**Expected output**: Validation report with PASS or FAIL decision.

**Agent Spawn Failure Handling (REQ-F-45)**:

If Task tool invocation fails when spawning quality-checker:

1. **Log error and retry once**:
   ```
   ERROR: quality-checker agent spawn failed for Chapter [current_chapter]

   Error: [error message from Task tool]

   Retrying agent invocation (Attempt 2 of 2)...
   ```

   Retry Task tool invocation with identical parameters.

2. **If second failure occurs**:
   ```
   ERROR: quality-checker agent spawn failed twice for Chapter [current_chapter]

   Diagnostic Information:
   - Agent type: quality-checker
   - Chapter number: [current_chapter]
   - Chapter file: .story-state/[Sanitized-Title]/chapters/chapter-[NN].md
   - Task: Validate chapter quality against rubrics
   - Error: [error message from second attempt]

   Quality validation is required to proceed. Without quality checks, prose quality cannot be guaranteed.

   Options:
   [Skip Quality Check] - Accept chapter without validation (not recommended)
   [Retry Manually] - I'll attempt simplified quality check
   [Save and Exit] - Stop generation, resume later
   [Cancel Generation] - Stop chapter generation

   What would you like to do?
   ```

   Handle user choice:
   - **Skip Quality Check**: Mark chapter as complete without quality validation, log warning in generation_notes, continue
   - **Retry Manually**: Attempt Task tool with reduced validation scope
   - **Save and Exit**: Update metadata.json, display resume command, STOP execution
   - **Cancel Generation**: Update metadata.json with final state, STOP execution

**Read validation result**:

Extract validation decision from quality-checker agent output.

Continue to Step 7.3.

---

#### 7.3: Handle Quality Check Result

**IF quality check result is PASS**:

1. **Confirm chapter approval**:
   ```
   Chapter [current_chapter] Quality Check: PASS ✓

   All 6 quality categories validated successfully.
   [X]/30 checklist items passed.

   Chapter saved and approved.
   ```

2. **Update metadata.json**:
   ```
   Read: .story-state/[Sanitized-Title]/metadata.json
   Update:
   {
     "completed_chapters": [current_chapter],
     "last_chapter_completed": "chapter-[current_chapter formatted as 2-digit]",
     "last_session": "[current date YYYY-MM-DD]",
     "current_status": [if current_chapter == total_chapters: "complete", else: "generating"]
   }
   Write updated metadata.json
   ```

3. **Proceed to next chapter**:
   - If current_chapter < total_chapters: Increment current_chapter, continue loop to Step 7.1
   - If current_chapter == total_chapters: Exit loop, proceed to Step 8

**IF quality check result is FAIL**:

1. **Initialize retry counter**: `retry_count = 0`
2. **Max retries**: `max_retries = 2`

3. **WHILE retry_count < max_retries AND quality_result == FAIL**:

   **Display retry message**:
   ```
   Chapter [current_chapter] Quality Check: FAIL

   Failed Categories: [list failed category names]

   Critical Issues:
   [List specific issues from validation report with line references]

   Retrying chapter generation (Attempt [retry_count + 1] of [max_retries])...
   ```

   **Re-spawn prose-writer agent** with quality feedback:
   ```
   Task tool parameters:
   - subagent_type: "story-engine-wyrd:prose-writer"
   - description: "Regenerate Chapter [current_chapter] (revision after quality check failure)"
   - prompt: "[Same base prompt as Step 7.1, but ADD:]

   REVISION CONTEXT:
   This is a revision of Chapter [current_chapter] after quality validation failure.

   Previous Attempt Issues:
   [Paste quality-checker validation report failed items with specific line references and issues]

   Required Fixes:
   - [List each failed category with specific corrections needed]

   Example fixes to apply:
   [If Character Voice failed due to dialogue inconsistency]:
   - Character [Name]'s dialogue must use [specific voice pattern from character file]
   - Line X used colloquial 'I dunno' but should use academic precision: 'I'm uncertain, but...'

   [If World Consistency failed due to mechanics violation]:
   - World rule: [specific rule from mechanics.md]
   - Violation: [what the prose did wrong]
   - Fix: [how to correct it]

   [Apply similar specific guidance for each failed check]

   Generate revised prose addressing ALL quality issues while maintaining narrative coherence."
   ```

   **Wait for revised prose-writer completion**.

   **Re-spawn quality-checker agent** (same invocation as Step 7.2):
   - Validate revised chapter
   - Extract new validation result

   **Update**: `retry_count += 1`

   **Check validation result**:
   - If PASS → Break out of retry loop, go to "IF quality check result is PASS" (Step 7.3 success path)
   - If FAIL AND retry_count < max_retries → Continue retry loop
   - If FAIL AND retry_count == max_retries → Exit retry loop, proceed to escalation

4. **IF still FAIL after max_retries (escalation to user)**:

   ```
   Chapter [current_chapter] Quality Check: FAILED after [max_retries] retry attempts

   Failed Categories: [list failed category names]

   Persistent Issues:
   [List issues that remain unfixed after retries]

   Validation report saved to:
   .story-state/[Sanitized-Title]/validation-reports/chapter-[current_chapter]-validation.md

   Options:
   [Accept anyway] - Mark chapter as complete despite quality issues (not recommended)
   [Manual edit] - You edit the chapter file manually, then I'll re-run quality check
   [Skip chapter] - Leave chapter incomplete, continue to next chapter (creates gap)
   [Cancel generation] - Stop chapter generation entirely

   What would you like to do?
   ```

   **Wait for user choice**:

   - **If "Accept anyway"**:
     - Update chapter frontmatter: `quality_checked: true` (with note: "User override")
     - Update metadata.json: completed_chapters += 1
     - Display warning: "Chapter [current_chapter] accepted with known quality issues."
     - Continue to next chapter (increment current_chapter, loop to Step 7.1)

   - **If "Manual edit"**:
     - Display: "Please edit the chapter file at: .story-state/[Sanitized-Title]/chapters/chapter-[NN].md"
     - Display: "When you're done editing, type 'ready' to re-run quality check."
     - Wait for user "ready" confirmation
     - Re-spawn quality-checker agent (Step 7.2)
     - If PASS → Update metadata, continue to next chapter
     - If FAIL → Return to escalation options (user can iterate on manual edits)

   - **If "Skip chapter"**:
     - Update metadata.json: Add current_chapter to "partial_chapters" array
     - Update chapter frontmatter: `status: "skipped"`
     - Display: "Chapter [current_chapter] skipped. Continuing to Chapter [current_chapter + 1]."
     - Continue to next chapter (increment current_chapter, loop to Step 7.1)

   - **If "Cancel generation"**:
     - Update metadata.json: `current_status: "incomplete"`
     - Display: "Chapter generation cancelled. [completed_chapters count] chapters completed. You can resume later with: /write-story continue .story-state/[Sanitized-Title]/PLAN.md"
     - STOP execution (exit chapter generation loop)

Continue to Step 7.4 (or loop back to 7.1 for next chapter).

---

#### 7.4: Continuity Checkpoint (Optional)

After each successful chapter save (quality check PASS or user override), check if continuity validation should run.

**Checkpoint Trigger Condition**:

Check if current chapter is a checkpoint milestone:
```
checkpoint_triggered = (current_chapter % checkpoint_interval == 0)
```

Where:
- `checkpoint_interval` = Read from PLAN.md frontmatter field `continuity_checkpoint_interval` (default: 3 if not specified)
- `current_chapter` = Current chapter number just completed

**Read checkpoint interval from PLAN.md**:
```
Read: .story-state/[Sanitized-Title]/PLAN.md
Extract from frontmatter: continuity_checkpoint_interval (optional field)
Default: 3 (if field not present)
```

**IF checkpoint_triggered == true**:

1. **Determine chapter range for validation**:
   ```
   Read: .story-state/[Sanitized-Title]/metadata.json
   Extract: continuity_checkpoints (array of previous checkpoint chapter numbers)

   If continuity_checkpoints is empty (first checkpoint):
     start_chapter = 1
   Else:
     start_chapter = max(continuity_checkpoints) + 1

   end_chapter = current_chapter

   chapter_range = "chapters {start_chapter}-{end_chapter}"
   ```

   **Examples**:
   - First checkpoint (ch. 3): Validate chapters 1-3
   - Second checkpoint (ch. 6): Validate chapters 4-6
   - Third checkpoint (ch. 9): Validate chapters 7-9

2. **Spawn continuity-validator agent** using Task tool:

   ```
   Task tool parameters:
   - subagent_type: "story-engine-wyrd:continuity-validator"
   - description: "Validate continuity for {chapter_range}"
   - prompt: "You are the continuity-validator agent detecting contradictions across chapters.

   Story directory: .story-state/[Sanitized-Title]/
   Chapter range to validate: {chapter_range}

   Context Files:
   1. metadata.json: .story-state/[Sanitized-Title]/metadata.json
      - Extract completed_chapters, continuity_checkpoints, continuity_checkpoint_interval

   2. PLAN.md: .story-state/[Sanitized-Title]/PLAN.md
      - Extract story structure, plot threads, chapter summaries

   3. Character files: .story-state/[Sanitized-Title]/characters/*.md
      - Establish canonical character traits (physical descriptions, voice, personality)

   4. World-state files: .story-state/[Sanitized-Title]/world-state/
      - mechanics.md (canonical world rules)
      - locations.md (canonical location descriptions)
      - timeline.md (canonical event chronology)

   5. Chapters to validate: .story-state/[Sanitized-Title]/chapters/chapter-{start_chapter}-{end_chapter}.md
      - Use Grep tool extensively for pattern matching

   Validation Requirements:
   1. Detect 4 contradiction categories per REQ-F-27:
      - Character Inconsistencies (traits, voice, knowledge, relationships)
      - World Rule Violations (mechanics, locations, limitations)
      - Timeline Contradictions (chronology, time passage, event sequence)
      - Plot Holes (active/resolved thread status)

   2. Use Grep tool for systematic searches:
      - Search character names + trait keywords (eye color, age, hair, etc.)
      - Search world mechanic keywords
      - Search timeline markers and time passage phrases
      - Search plot thread keywords

   3. Cross-reference all findings against canonical story bible files

   4. Output contradiction report with:
      - Specific chapter:line references (e.g., 'Ch. 5 Line 234')
      - Category breakdown (character/world/timeline/plot)
      - Severity classification (critical/moderate/minor)
      - PASS or FAIL status

   5. Save detailed report to:
      .story-state/[Sanitized-Title]/continuity-reports/checkpoint-{end_chapter}-report.md

   6. Update metadata.json:
      - Append {end_chapter} to continuity_checkpoints array if PASS
      - Set current_status to 'continuity_error' if FAIL
      - Increment continuity_issues_found by contradiction count

   Follow the continuity-validator agent definition at story-engine-wyrd/agents/continuity-validator.md for complete instructions."
   ```

   **Wait for continuity-validator agent completion**.

   **Agent Spawn Failure Handling (REQ-F-45)**:

   If Task tool invocation fails when spawning continuity-validator:

   a. **Log error and retry once**:
      ```
      ERROR: continuity-validator agent spawn failed for checkpoint {end_chapter}

      Error: [error message from Task tool]

      Retrying agent invocation (Attempt 2 of 2)...
      ```

      Retry Task tool invocation with identical parameters.

   b. **If second failure occurs**:
      ```
      ERROR: continuity-validator agent spawn failed twice for checkpoint {end_chapter}

      Diagnostic Information:
      - Agent type: continuity-validator
      - Checkpoint: Chapter {end_chapter}
      - Chapter range: {chapter_range}
      - Story directory: .story-state/[Sanitized-Title]/
      - Task: Cross-chapter contradiction detection
      - Error: [error message from second attempt]

      Continuity validation is optional but recommended for long-form stories.

      Options:
      [Skip Continuity Check] - Continue without validation (continuity issues may accumulate)
      [Retry Manually] - I'll attempt simplified continuity check
      [Save and Exit] - Stop generation, resume later
      [Cancel Generation] - Stop chapter generation

      What would you like to do?
      ```

      Handle user choice:
      - **Skip Continuity Check**: Log warning in generation_notes, continue to next chapter
      - **Retry Manually**: Attempt Task tool with reduced scope (fewer chapters)
      - **Save and Exit**: Update metadata.json, display resume command, STOP execution
      - **Cancel Generation**: Update metadata.json with final state, STOP execution

3. **Read validation result**:

   Extract validation status from continuity-validator agent output:
   - **PASS**: No contradictions detected
   - **FAIL**: Contradictions found (critical, moderate, or minor)

4. **Handle validation result**:

   **IF validation result is PASS**:

   ```
   Continuity Checkpoint {end_chapter}: PASS ✓

   Validated {chapter_range} across 4 categories:
   - Character Inconsistencies: 0
   - World Rule Violations: 0
   - Timeline Contradictions: 0
   - Plot Holes: 0

   All chapters maintain continuity with story bible and prior chapters.

   Next checkpoint: Chapter {current_chapter + checkpoint_interval}

   Proceeding with chapter generation...
   ```

   Update metadata.json:
   ```
   Read: .story-state/[Sanitized-Title]/metadata.json
   Append to continuity_checkpoints: [{end_chapter}]
   Write updated metadata.json
   ```

   Continue to Step 7.5 (Chapter Progress Update).

   **IF validation result is FAIL**:

   **Parse contradiction report** from agent output to extract:
   - Total contradictions count
   - Critical contradictions (list with chapter:line references)
   - Moderate contradictions (list with chapter:line references)
   - Minor contradictions (list with chapter:line references)

   **Classify contradictions by auto-resolution capability**:

   For each contradiction, determine if it's **Simple** or **Complex**:

   **Simple Contradictions** (auto-correctable):
   - Single-value trait updates to canonical files
   - Examples:
     - Eye color mismatch: "Ch. 5 says brown, character file says gray" → Update character file to canonical value (choose one)
     - Location description typo: "Ch. 3 says 'blue glow', ch. 7 says 'green glow'" → Update world-state to establish canonical description
     - Age inconsistency: "Ch. 2 says 28, ch. 5 says 30" → Update character file with canonical age
   - Criteria: Contradiction can be resolved by updating a single canonical file field without changing plot logic

   **Complex Contradictions** (require user decision):
   - Plot logic violations
   - Timeline impossibilities
   - Character death/resurrection contradictions
   - World rule violations that affect plot progression
   - Examples:
     - "Character died in ch. 5 but appears alive in ch. 8"
     - "Magic system allows X in ch. 3 but ch. 7 says it's impossible"
     - "Event A happens after Event B in timeline, but ch. 9 reverses this"
   - Criteria: Contradiction requires revising chapter prose or marking as intentional deviation

   **Auto-correct simple contradictions**:

   For each simple contradiction:
   ```
   1. Identify canonical source file (character file, mechanics.md, locations.md, etc.)
   2. Identify which version is "correct" (use earliest appearance OR most frequent)
   3. Update canonical file with chosen value using Edit tool:

      Example:
      Edit: .story-state/[Sanitized-Title]/characters/protagonist-aria.md
      Old: "Eyes: brown"
      New: "Eyes: pale gray (canonical from Ch. 1, Line 234)"

   4. Add resolution note to metadata.json:
      Read metadata.json
      Append to generation_notes: "Continuity auto-fix: Updated Aria eye color to 'pale gray' (Ch. 1 canonical)"
      Increment continuity_issues_resolved by 1
      Write metadata.json
   ```

   Display auto-corrections to user:
   ```
   Auto-Corrected Simple Contradictions: {count}

   - Aria eye color: Updated character file to 'pale gray' (Ch. 1 canonical)
   - Archive location description: Updated world-state to 'blue glow' (Ch. 1 canonical)
   - Theron age: Updated character file to 'sixty-three' (Ch. 2 canonical)

   Canonical files updated. These traits are now locked for future chapters.
   ```

   **Present complex contradictions to user**:

   For each complex contradiction, present options using AskUserQuestion tool:

   ```
   Complex Contradiction Detected:

   Ch. 5 Line 234: "Theron collapsed, lifeless, the poison having done its work."
   Ch. 8 Line 567: "Theron stepped into the room, his eyes scanning for threats."

   ISSUE: Character appears to have died in Ch. 5 but is alive in Ch. 8 without explanation.

   How should this be resolved?

   Options via AskUserQuestion:
   [Revise Ch. 8] - Remove Theron from Ch. 8 (canonical: character died in Ch. 5)
   [Revise Ch. 5] - Change Ch. 5 to have Theron survive or nearly die (allow Ch. 8 appearance)
   [Mark as Intentional] - This is a planned plot twist (e.g., resurrection, fake death) that will be explained later
   [Explain] - Tell me more about why this happened so I can suggest a resolution
   ```

   **Wait for user choice** for each complex contradiction.

   Handle user choices:

   - **If "Revise Ch. X"**:
     ```
     1. Identify which chapter needs revision (e.g., Ch. 8)
     2. Re-spawn prose-writer agent with contradiction context:

        Task tool parameters:
        - subagent_type: "story-engine-wyrd:prose-writer"
        - description: "Revise Chapter {X} to resolve continuity contradiction"
        - prompt: "[Same base prompt as Step 7.1, but ADD:]

        CONTINUITY REVISION CONTEXT:
        This is a revision to fix a critical continuity error.

        Contradiction:
        {paste contradiction description with chapter:line references}

        Required Change:
        {describe what must be fixed - e.g., 'Remove all appearances of Theron from this chapter as character died in Ch. 5'}

        Constraints:
        - Maintain all other chapter events and plot beats
        - Preserve narrative coherence with surrounding chapters
        - Update plot threads if affected by this change

        Generate revised prose addressing this contradiction."

     3. Wait for revised prose-writer completion
     4. Re-spawn quality-checker agent to validate revised chapter
     5. If quality check PASS:
        - Update metadata.json: Increment continuity_issues_resolved
        - Add note: "Resolved contradiction: [brief description]"
     6. If quality check FAIL:
        - Retry revision once OR escalate to user for manual edit
     ```

   - **If "Mark as Intentional"**:
     ```
     1. Ask user for explanation: "Please briefly explain why this is intentional (e.g., 'Fake death reveal planned for Ch. 15')"
     2. Wait for user explanation
     3. Update metadata.json:
        Read metadata.json
        Append to generation_notes: "Intentional deviation: {contradiction} - Reason: {user explanation}"
        Increment continuity_issues_resolved by 1
        Write metadata.json
     4. Display confirmation:
        "Marked as intentional. This deviation will be noted in story bible.
        Remember to address this in future chapters as planned."
     ```

   - **If "Explain"**:
     ```
     1. Display detailed context:
        "Let me provide more context about this contradiction:

        Timeline:
        - Ch. 5 (Day 12): [event description]
        - Ch. 8 (Day 18): [event description]

        Character Arc:
        [Theron's arc from PLAN.md]

        Plot Threads:
        [Relevant plot threads]

        Possible resolutions:
        A) Revise Ch. 5 to have Theron survive (near-death instead of death)
        B) Revise Ch. 8 to use a different character for this scene
        C) Add resurrection/fake death explanation in Ch. 6-7 (requires revising those chapters)

        Which approach works best for your story?"

     2. Wait for user decision
     3. Route to appropriate resolution (Revise Ch. X or Mark Intentional)
     ```

   **After all contradictions resolved**:

   ```
   Continuity Checkpoint {end_chapter}: All Contradictions Resolved ✓

   Summary:
   - Total Contradictions Found: {count}
   - Auto-Corrected (Simple): {simple_count}
   - User-Resolved (Complex): {complex_count}
   - Marked as Intentional: {intentional_count}

   Updated metadata.json:
   - continuity_issues_found: +{count}
   - continuity_issues_resolved: +{count}

   Canonical files updated: {list affected files}

   Next checkpoint: Chapter {current_chapter + checkpoint_interval}

   Proceeding with chapter generation...
   ```

   Update metadata.json:
   ```
   Read: .story-state/[Sanitized-Title]/metadata.json
   Update:
   {
     "continuity_checkpoints": [...existing, {end_chapter}],
     "continuity_issues_found": [increment by total contradiction count],
     "continuity_issues_resolved": [increment by total contradiction count],
     "current_status": "in_progress"  // Reset from 'continuity_error' if it was set
   }
   Write updated metadata.json
   ```

   Continue to Step 7.5 (Chapter Progress Update).

   **CRITICAL: Block next chapter generation until all contradictions resolved**

   Do NOT proceed to Step 7.5 or loop back to Step 7.1 until:
   - All simple contradictions are auto-corrected
   - All complex contradictions are user-resolved
   - metadata.json is updated with resolutions
   - current_status is NOT 'continuity_error'

**IF checkpoint_triggered == false**:

Skip continuity validation. Continue directly to Step 7.5 (Chapter Progress Update).

---

**Example Scenarios: Continuity Checkpoint Workflow**

**Scenario 1: First Checkpoint (Ch. 3), PASS Result**

```
Context:
- current_chapter = 3
- checkpoint_interval = 3 (default from PLAN.md)
- continuity_checkpoints = [] (empty, first checkpoint)
- checkpoint_triggered = (3 % 3 == 0) → TRUE

Workflow:
1. Determine range: start_chapter = 1, end_chapter = 3 → "chapters 1-3"
2. Spawn continuity-validator agent with range 1-3
3. Agent validates and returns: PASS (no contradictions)
4. Display: "Continuity Checkpoint 3: PASS ✓"
5. Update metadata.json: continuity_checkpoints = [3]
6. Continue to Step 7.5 (Chapter Progress Update)
7. Loop back to Step 7.1 for Chapter 4
```

**Scenario 2: Second Checkpoint (Ch. 6), FAIL with Simple Contradictions**

```
Context:
- current_chapter = 6
- checkpoint_interval = 3
- continuity_checkpoints = [3]
- checkpoint_triggered = (6 % 3 == 0) → TRUE

Workflow:
1. Determine range: start_chapter = 4 (max[3] + 1), end_chapter = 6 → "chapters 4-6"
2. Spawn continuity-validator agent with range 4-6
3. Agent validates and returns: FAIL
   - Simple contradictions: 2
     - Ch. 4 Line 123: Aria eye color "brown" (character file says "pale gray")
     - Ch. 5 Line 456: Archive description "green glow" (world-state says "blue glow")
   - Complex contradictions: 0
4. Auto-correct simple contradictions:
   - Update character file: Eyes = "pale gray" (Ch. 1 canonical)
   - Update world-state: Archive glow = "blue glow" (Ch. 1 canonical)
5. Display: "Auto-Corrected Simple Contradictions: 2"
6. Update metadata.json:
   - continuity_checkpoints = [3, 6]
   - continuity_issues_found = 2
   - continuity_issues_resolved = 2
   - generation_notes += ["Auto-fix: Aria eye color", "Auto-fix: Archive glow"]
7. Continue to Step 7.5 (Chapter Progress Update)
8. Loop back to Step 7.1 for Chapter 7
```

**Scenario 3: Third Checkpoint (Ch. 9), FAIL with Complex Contradictions**

```
Context:
- current_chapter = 9
- checkpoint_interval = 3
- continuity_checkpoints = [3, 6]
- checkpoint_triggered = (9 % 3 == 0) → TRUE

Workflow:
1. Determine range: start_chapter = 7 (max[3,6] + 1), end_chapter = 9 → "chapters 7-9"
2. Spawn continuity-validator agent with range 7-9
3. Agent validates and returns: FAIL
   - Simple contradictions: 0
   - Complex contradictions: 1
     - Ch. 7 Line 234: "Theron collapsed, lifeless"
     - Ch. 9 Line 567: "Theron entered the room"
     - ISSUE: Character died in Ch. 7 but appears in Ch. 9
4. Present complex contradiction to user via AskUserQuestion:
   Options: [Revise Ch. 9] [Revise Ch. 7] [Mark Intentional] [Explain]
5. User selects: "Revise Ch. 9"
6. Re-spawn prose-writer agent with instruction to remove Theron from Ch. 9
7. Re-spawn quality-checker agent to validate revised Ch. 9
8. Quality check PASS
9. Display: "Continuity Checkpoint 9: All Contradictions Resolved ✓"
10. Update metadata.json:
    - continuity_checkpoints = [3, 6, 9]
    - continuity_issues_found = 1
    - continuity_issues_resolved = 1
    - generation_notes += ["Resolved: Removed Theron from Ch. 9 (died in Ch. 7)"]
11. Continue to Step 7.5 (Chapter Progress Update)
12. Loop back to Step 7.1 for Chapter 10
```

**Scenario 4: Non-Checkpoint Chapter (Ch. 4), Skip Validation**

```
Context:
- current_chapter = 4
- checkpoint_interval = 3
- continuity_checkpoints = [3]
- checkpoint_triggered = (4 % 3 == 0) → FALSE

Workflow:
1. Skip continuity validation (checkpoint_triggered == false)
2. Continue directly to Step 7.5 (Chapter Progress Update)
3. Loop back to Step 7.1 for Chapter 5
```

**Scenario 5: Custom Checkpoint Interval (Every 5 Chapters)**

```
Context:
- PLAN.md frontmatter: continuity_checkpoint_interval: 5
- current_chapter = 5
- checkpoint_interval = 5 (from PLAN.md)
- continuity_checkpoints = []
- checkpoint_triggered = (5 % 5 == 0) → TRUE

Workflow:
1. Determine range: start_chapter = 1, end_chapter = 5 → "chapters 1-5"
2. Spawn continuity-validator agent with range 1-5
3. Agent validates and returns: PASS
4. Update metadata.json: continuity_checkpoints = [5]
5. Next checkpoint will be: Chapter 10 (5 + 5)
```

**Scenario 6: User Marks Contradiction as Intentional**

```
Context:
- current_chapter = 12
- Complex contradiction found:
  - Ch. 10: "Memory stones can hold max 7 memories"
  - Ch. 12: "Aria's stone held 9 memories now"

User Response:
- Selects: "Mark as Intentional"
- Provides reason: "Plot twist - memory stones can be upgraded in Ch. 15"

Workflow:
1. Update metadata.json:
   generation_notes += ["Intentional: Memory stone capacity exceeded (upgrade reveal in Ch. 15)"]
2. Update world-state/mechanics.md:
   Add note: "Memory stones: Max 7 memories (standard), upgradable to 9+ (reveal Ch. 15)"
3. Display: "Marked as intentional. Remember to address upgrade reveal in Ch. 15."
4. Continue to Step 7.5
```

---

#### 7.5: Chapter Progress Update

After each successful chapter save (quality check PASS or user override), and after optional continuity checkpoint:

**Display progress to user**:
```
Progress: Chapter [current_chapter] of [total_chapters] complete

[Show progress bar or simple ratio: ████████░░ 8/10]

Completed chapters:
- Chapter 1: [title from chapter-01.md frontmatter]
- Chapter 2: [title from chapter-02.md frontmatter]
...
- Chapter [current_chapter]: [title from current chapter frontmatter]

[If current_chapter < total_chapters]:
Next: Chapter [current_chapter + 1] - [title from PLAN.md chapter summary]

[If current_chapter == total_chapters]:
All chapters complete! Proceeding to final status update...
```

**Loop control**:
- If current_chapter < total_chapters: Increment current_chapter, return to Step 7.1
- If current_chapter == total_chapters: Exit loop, proceed to Step 8

---

#### 7.6: Error Handling for Chapter Generation

**Empty Chapter Generation (REQ-F-50)**:

If chapter file word_count < 100 words:

1. **Log error**:
   ```
   ERROR: Chapter [current_chapter] generated empty or insufficient content ([word_count] words).

   This may indicate:
   - Context limit issue
   - Prose-writer agent failure
   - Insufficient PLAN.md chapter summary detail
   ```

2. **Retry once** with explicit instruction:
   ```
   Re-spawn prose-writer with added instruction:
   "CRITICAL: Generate substantial prose. Previous attempt produced only [word_count] words.
   Ensure chapter covers all Events from PLAN.md chapter summary with full scene development,
   dialogue, description, and narrative detail. Target minimum 3000 words."
   ```

3. **If still empty after retry**:
   ```
   ERROR: Chapter [current_chapter] generation produced empty output after retry.

   Possible causes:
   - Context window exhausted (too many previous chapters loaded)
   - PLAN.md chapter summary too sparse
   - Agent invocation failure

   Options:
   [Retry with minimal context] - Load only Chapter [current_chapter] summary, no previous chapters
   [Skip chapter] - Mark incomplete, continue to next chapter
   [Split session] - Save progress, resume in new session with fresh context
   [Cancel generation] - Stop and review PLAN.md chapter summary detail

   What would you like to do?
   ```

   Handle user choice similarly to quality check escalation (Step 7.3).

**Agent Spawn Failure (REQ-F-45)**:

If Task tool invocation fails (prose-writer or quality-checker):

1. **Retry once** with same parameters:
   ```
   ERROR: [Agent type] spawn failed for Chapter [current_chapter].

   Error: [error message from Task tool]

   Retrying agent invocation (Attempt 2 of 2)...
   ```

2. **If second failure**:
   ```
   ERROR: [Agent type] spawn failed twice for Chapter [current_chapter].

   Diagnostic Information:
   - Agent type: [prose-writer / quality-checker]
   - Chapter number: [current_chapter]
   - Story directory: .story-state/[Sanitized-Title]/
   - Error: [error message]

   Options:
   [Retry manually] - You can attempt to invoke agent yourself
   [Skip chapter] - Mark chapter incomplete, continue to next chapter
   [Cancel generation] - Stop chapter generation entirely

   What would you like to do?
   ```

   Handle user choice.

---

### Step 8: Chapter Generation Complete

All chapters have been generated and validated (or user has chosen to skip/accept problematic chapters).

**Final Status Update**:

1. **Read final metadata**:
   ```
   Read: .story-state/[Sanitized-Title]/metadata.json
   Extract:
   - total_chapters
   - completed_chapters
   - current_status
   ```

2. **Display completion summary**:
   ```
   Story Generation Complete! ✓

   Title: [from PLAN.md frontmatter]
   Format: [from PLAN.md frontmatter]
   Total Chapters: [total_chapters]
   Completed Chapters: [completed_chapters]
   [If completed_chapters < total_chapters]: Skipped/Incomplete: [list chapter numbers]

   Story files saved to: .story-state/[Sanitized-Title]/

   Directory structure:
   - PLAN.md (master plan)
   - characters/ ([count] character profiles)
   - chapters/ ([completed_chapters] chapter files)
   - quality-rubrics.md (validation criteria)
   - metadata.json (progress tracking)

   [If completed_chapters == total_chapters]:
   Your [total_chapters]-chapter [format] novel is complete!

   [If completed_chapters < total_chapters]:
   Some chapters were skipped or incomplete. You can resume generation or manually complete
   missing chapters using: /write-story continue .story-state/[Sanitized-Title]/PLAN.md
   ```

3. **Update final metadata**:
   ```
   Update metadata.json:
   {
     "current_status": [if completed_chapters == total_chapters: "complete", else: "incomplete"],
     "last_session": "[current date YYYY-MM-DD]",
     "completed_chapters": [final count]
   }
   Write updated metadata.json
   ```

4. **Next steps information**:
   ```
   ---

   Next Steps:

   [PLACEHOLDER - TASK-011: Continuity Validation]
   After TASK-011 implementation, continuity-validator agent will review all chapters for
   cross-chapter contradictions and consistency issues.

   [PLACEHOLDER - TASK-015: Story Compilation]
   After TASK-015 implementation, story compilation skill will stitch all chapters into
   a single full novel document with table of contents.

   Current Capabilities:
   - View individual chapters: .story-state/[Sanitized-Title]/chapters/chapter-[NN].md
   - Review character profiles: .story-state/[Sanitized-Title]/characters/
   - Edit PLAN.md or chapters manually
   - Resume generation if incomplete: /write-story continue .story-state/[Sanitized-Title]/PLAN.md
   ```

**STOP execution**. Chapter generation workflow complete.

**Note**: Continuity validation (TASK-011) and story compilation (TASK-015) will be implemented separately. For now, users have all individual chapters and can manually compile or continue working with the story files.

---

## Resume Workflow

**Purpose**: Resume story generation from existing `.story-state/` directories. Handles interrupted sessions, partial chapters, and continuation from last completed work.

**Triggered by**: TASK-008 routing when input starts with "continue" keyword

**Requirements**: REQ-F-35, REQ-F-36, REQ-F-37, REQ-F-38, REQ-F-24, REQ-F-49, REQ-F-52, REQ-F-53

---

### Resume Step 1: Parse and Validate Resume Command

**Extract plan file path from user input**:

Input pattern: `continue .story-state/[Story]/PLAN.md` or `continue [path-to-plan.md]`

Example: `/write-story continue .story-state/Cyberpunk-Rebellion/PLAN.md`

**Parse plan file path**:
```
Extract path portion after "continue" keyword
Trim whitespace
Store as: plan_file_path
```

**Security Validation (CRITICAL)**:

```bash
# Check for directory traversal attempts
if [plan_file_path contains ".."] then
    ERROR: "Invalid path: directory traversal not allowed. Path cannot contain '..' sequences.

    Example of valid resume command:
    /write-story continue .story-state/Cyberpunk-Rebellion/PLAN.md"
    STOP execution
end if
```

**Validate plan file exists**:

Use Bash tool to check file existence:
```bash
test -f [plan_file_path]
```

If file does not exist:
```
ERROR: Plan file not found: [plan_file_path]

Possible causes:
- File path is incorrect
- .story-state/ directory was deleted or moved
- You haven't created a story yet

To start a new story instead:
/write-story [your story description]

What would you like to do?
```

STOP execution if file doesn't exist.

Continue to Resume Step 2.

---

### Resume Step 2: Validate Story Bible Directory

**Extract story directory from plan file path**:

```
Example: .story-state/Cyberpunk-Rebellion/PLAN.md
Extract: .story-state/Cyberpunk-Rebellion/

Store as: story_directory
```

**Validate directory structure per REQ-F-49**:

Use Bash tool to check required files/directories:

```bash
# Check story directory exists
test -d [story_directory]

# Check metadata.json exists
test -f [story_directory]/metadata.json

# Check characters directory exists
test -d [story_directory]/characters

# Check chapters directory exists
test -d [story_directory]/chapters
```

**If metadata.json is missing**:

```
ERROR: Story bible incomplete - metadata.json not found in [story_directory]

This directory does not appear to be a valid story state directory.

The .story-state/ structure requires:
- PLAN.md (master plan)
- metadata.json (progress tracking)
- characters/ directory
- chapters/ directory

Options:
[Reinitialize] - Recreate metadata.json from existing PLAN.md (if plan exists)
[Start New Story] - Begin a new story instead
[Cancel] - Stop and check directory manually

What would you like to do?
```

Handle user choice:
- **If "Reinitialize"**: Create metadata.json from PLAN.md (read total_chapters, set completed_chapters to 0, scan chapters/ directory for existing chapters)
- **If "Start New Story"**: Route back to Step 1 Input Parsing (natural language workflow)
- **If "Cancel"**: STOP execution

**If directory structure is valid**: Continue to Resume Step 3.

---

### Resume Step 3: Load Story Bible State

**Read metadata.json to identify resume point**:

```
Read: [story_directory]/metadata.json
```

**Validate JSON Structure (REQ-F-46)**:

After reading metadata.json, validate JSON structure:

```
1. PARSE JSON content

IF JSON parsing fails:
    ERROR: "Corrupted metadata.json file

    File: [story_directory]/metadata.json
    Error: [JSON parsing error]

    The metadata.json file has invalid JSON syntax.

    This may have occurred due to:
    - Manual editing with syntax errors
    - File corruption
    - Incomplete write operation

    Options:
    [View File] - Show me the raw file content
    [Recreate from PLAN.md] - Rebuild metadata.json from PLAN.md and existing chapters
    [Edit Manually] - I'll fix the JSON syntax myself
    [Cancel] - Stop resume operation

    What would you like to do?"

    Handle user choice:
    - **View File**: Display metadata.json content for user inspection
    - **Recreate from PLAN.md**: Scan PLAN.md and chapters/ directory to rebuild metadata.json
    - **Edit Manually**: Show file path, wait for user confirmation when done, re-read
    - **Cancel**: STOP execution

    IF cannot recover valid metadata.json: STOP execution
end if

2. VALIDATE required fields exist:

Required fields: story_title, format, total_chapters, completed_chapters, current_status

For each required field:
    IF field is missing:
        WARNING: "metadata.json missing required field '[field_name]'

        Using default value: [default]"

        Set defaults:
        - story_title: [extract from PLAN.md or directory name]
        - format: "Serialized"
        - total_chapters: [extract from PLAN.md frontmatter]
        - completed_chapters: [scan chapters/ directory]
        - current_status: "in_progress"
        - partial_chapters: []
        - continuity_checkpoints: []
        - generation_notes: []
    end if

    IF field type is incorrect:
        WARNING: "Field '[field_name]' has incorrect type

        Expected: [type]
        Found: [actual type]

        Attempting conversion or using default..."

        Try to convert or use default value
    end if
end for
```

**Extract critical fields**:
- story_title (string, validated)
- format (string: "Epic" or "Serialized", validated)
- total_chapters (integer, validated)
- completed_chapters (array of integers: [1, 2, 3, ..., 15], validated)
- partial_chapters (array of integers: [16] or [], validated)
- last_chapter_completed (string: "chapter-15" or null)
- current_status (string: "in_progress" / "complete" / "continuity_error" / "incomplete")
- continuity_checkpoints (array of integers: [3, 6, 9, 12, 15])
- continuity_issues_found (integer)
- continuity_issues_resolved (integer)
- quality_issues_found (integer)
- quality_issues_resolved (integer)
- last_session (ISO date string)
- plan_approved_at (ISO date string)
- generation_notes (array of strings)

**Read PLAN.md to understand narrative structure per REQ-F-37**:

```
Read: [story_directory]/PLAN.md
```

**Validate YAML Frontmatter (REQ-F-46, REQ-F-48)**:

After reading PLAN.md, validate frontmatter structure:

```
1. PARSE frontmatter between --- delimiters

IF frontmatter parsing fails:
    ERROR: "Corrupted YAML frontmatter in PLAN.md

    File: [story_directory]/PLAN.md
    Error: [YAML parsing error with line number if available]

    The PLAN.md file has invalid YAML syntax in its frontmatter section.

    This may have occurred due to:
    - Manual editing with syntax errors (REQ-F-48)
    - File corruption
    - Incomplete write operation

    Options:
    [View File] - Show me the raw file content to identify the issue
    [Use Backup] - Restore from PLAN.md.backup-[timestamp] if available
    [Edit Manually] - I'll fix the YAML syntax myself
    [Cancel] - Stop resume operation

    What would you like to do?"

    Handle user choice:
    - **View File**: Display PLAN.md for user inspection
    - **Use Backup**: Check for backup files, restore if available
    - **Edit Manually**: Show file path, wait for confirmation, re-read
    - **Cancel**: STOP execution

    IF cannot recover valid PLAN.md: STOP execution
end if

2. VALIDATE required frontmatter fields:

Required fields: title, world, format, total_chapters, version

For each required field:
    IF field is missing:
        WARNING: "PLAN.md missing required field '[field_name]'

        Using default or reconstructing from existing data..."

        Set defaults:
        - title: [extract from metadata.json or directory name]
        - world: "Original"
        - lens: "None"
        - format: [extract from metadata.json]
        - total_chapters: [extract from metadata.json]
        - version: "1.0.0"
        - created: [extract from metadata.json created date]
        - continuity_checkpoint_interval: 3
    end if

    IF field type is incorrect (e.g., total_chapters is string not integer):
        WARNING: "Field '[field_name]' has incorrect type

        Expected: [type]
        Found: [actual type]

        Attempting conversion..."

        Try to convert value to expected type
        If conversion fails: Use default value or metadata.json value
    end if
end for
```

**Extract from frontmatter** (validated):
- title (string, validated)
- world (string: world name, validated)
- lens (string: lens name or "None", validated)
- format (string: "Epic" or "Serialized", validated)
- total_chapters (integer - should match metadata.json, validated)
- part_structure (optional: "3-act" or null)
- continuity_checkpoint_interval (optional: default 3)
- created (ISO date)
- version (semantic version: "1.0.0")

**Extract from body**:
- Story Concept section (for context)
- Character Summary section (list of main characters)
- Chapter Summaries (array of chapter objects with Purpose, Events, Character Arcs, Plot Threads, Word Count Target)

**Verify consistency between metadata.json and PLAN.md**:

```
If metadata.total_chapters != PLAN.total_chapters then
    WARNING: "Mismatch detected:
    - metadata.json reports [X] total chapters
    - PLAN.md specifies [Y] total chapters

    Using PLAN.md as source of truth (per REQ-F-52).

    Updating metadata.json to match PLAN.md..."

    Update metadata.json: total_chapters = PLAN.total_chapters
end if
```

**Check if story is already complete**:

```
If current_status == "complete" then
    Display: "Story '[story_title]' is already complete!

    All [total_chapters] chapters have been generated.

    Story files location: [story_directory]

    Options:
    [View Chapters] - List all chapter files
    [Regenerate Chapter] - Select a specific chapter to regenerate
    [Start New Story] - Begin a different story
    [Exit] - Nothing to do

    What would you like to do?"

    Wait for user choice and handle accordingly
    STOP execution (do not proceed to chapter generation)
end if
```

**Verify character files exist**:

```
Use Bash tool:
ls [story_directory]/characters/*.md

Count character files found.

If 0 character files:
    Note: "No character files found. Will run Character Building Phase (Step 6) before resuming chapter generation."
    Set flag: needs_character_building = true
Else:
    Note: "Found [count] character files."
    Set flag: needs_character_building = false
```

**Verify world-state files exist (optional)**:

```
Use Bash tool:
ls [story_directory]/world-state/*.md 2>/dev/null || true

If world-state files exist:
    Note: "World-state files available for context."
Else:
    Note: "No world-state files (optional)."
```

Continue to Resume Step 4.

---

### Resume Step 4: Detect Plan File Conflicts (REQ-F-52)

**Compare user-provided plan path with canonical story-state plan**:

```
canonical_plan_path = [story_directory]/PLAN.md
user_provided_plan_path = [plan_file_path from Resume Step 1]

If user_provided_plan_path != canonical_plan_path then
    # User referenced a different plan file (e.g., edited copy outside .story-state/)

    Ask user via AskUserQuestion tool:

    Question: "I detected you referenced a plan file that differs from the canonical story state plan. Which version should I use?"

    Header: "Plan Conflict"

    Options:
    [Use Original Plan] - Continue with existing .story-state/[Story]/PLAN.md (ignore provided file)
    [Use Provided Plan] - Replace story state with provided plan file (will increment version)
    [View Both Plans] - Show differences between the two files
    [Cancel Resume] - Stop and let me resolve manually

    Wait for user choice
end if
```

**Handle user choice**:

**If "Use Original Plan"**:
```
Display: "Using canonical plan from [canonical_plan_path]
Ignoring provided file: [user_provided_plan_path]

Proceeding with resume..."

Set plan_file_to_use = canonical_plan_path
Continue to Resume Step 5
```

**If "Use Provided Plan"**:
```
1. Read user-provided plan file:
   Read: [user_provided_plan_path]
   Extract frontmatter version field (e.g., "1.0.0")

2. Increment version (e.g., "1.0.0" → "1.1.0"):
   Parse semantic version: major.minor.patch
   Increment minor version: minor += 1
   New version: "[major].[minor].0"

3. Update frontmatter version in provided plan content

4. Backup existing canonical plan:
   Use Bash tool:
   cp [canonical_plan_path] [story_directory]/PLAN.md.backup-[timestamp]

5. Write new plan to canonical location:
   Write: [canonical_plan_path]
   Content: [updated plan with incremented version]

6. Update metadata.json:
   Add to generation_notes: "Plan replaced from [user_provided_plan_path] on [date]"

7. Display: "Plan updated ✓

   Old plan backed up to: PLAN.md.backup-[timestamp]
   New plan version: [new version]

   Proceeding with resume using updated plan..."

Set plan_file_to_use = canonical_plan_path
Continue to Resume Step 5
```

**If "View Both Plans"**:
```
1. Read both plan files:
   Read: [canonical_plan_path]
   Read: [user_provided_plan_path]

2. Display comparison:
   "Canonical Plan ([canonical_plan_path]):
   - Version: [version from frontmatter]
   - Total Chapters: [total_chapters]
   - Last Updated: [from frontmatter]
   - Story Concept: [first 200 chars...]

   Provided Plan ([user_provided_plan_path]):
   - Version: [version from frontmatter]
   - Total Chapters: [total_chapters]
   - Last Updated: [from frontmatter]
   - Story Concept: [first 200 chars...]

   Key Differences:
   [Compare total_chapters, chapter summaries, character lists]

   Which plan should I use?"

3. Re-present options: [Use Original Plan] [Use Provided Plan] [Cancel Resume]

4. Wait for user choice and handle as above
```

**If "Cancel Resume"**:
```
Display: "Resume operation cancelled.

To resume later:
/write-story continue [story_directory]/PLAN.md

Story files remain unchanged at: [story_directory]"

STOP execution
```

**If no conflict** (user_provided_plan_path == canonical_plan_path):
```
# No conflict, proceed normally
Set plan_file_to_use = canonical_plan_path
Continue to Resume Step 5
```

---

### Resume Step 5: Handle Partial Chapters (REQ-F-24, REQ-F-53)

**Check metadata.json partial_chapters array**:

```
If partial_chapters array is NOT empty (e.g., [16]):
    # Partial chapters exist and need handling

    For each partial_chapter_number in partial_chapters:

        1. Identify partial chapter file:
           partial_chapter_file = [story_directory]/chapters/chapter-[partial_chapter_number formatted as 2-digit].md

           Example: chapter-16.md

        2. Check if partial file exists:
           Use Bash tool: test -f [partial_chapter_file]

           If file does NOT exist:
               # Marked as partial but file is missing - treat as incomplete
               Display: "Chapter [partial_chapter_number] marked as partial but file is missing.
               Will regenerate from scratch."

               Remove partial_chapter_number from partial_chapters array
               Continue to next partial chapter

           If file exists:
               # Read partial chapter to evaluate
               Read: [partial_chapter_file]

               Extract frontmatter:
               - word_count (integer)
               - status (string: could be "incomplete" / "partial" / "revision_needed")
               - chapter_title (string)

               Extract prose body (everything after frontmatter)

        3. Evaluate if partial content is salvageable:

           Decision criteria:
           - If word_count < 500 → NOT salvageable (too sparse)
           - If status == "incomplete" → NOT salvageable (explicitly marked)
           - If prose body is empty or < 100 words → NOT salvageable
           - Otherwise → POTENTIALLY salvageable (but safer to regenerate)

           **DECISION: Always regenerate completely (safer approach per REQ-F-24)**

           Rationale: Partial chapters may have:
           - Incomplete narrative arcs
           - Missing plot beats from PLAN.md chapter summary
           - Context issues with previous chapters
           - Quality problems that caused failure

           Complete regeneration ensures consistency.

        4. Mark partial chapter for regeneration:

           Display: "Partial Chapter Detected: Chapter [partial_chapter_number]

           Status: [status from frontmatter]
           Word Count: [word_count] words
           Title: [chapter_title]

           This chapter was started but not completed in previous session.

           Decision: Regenerating completely to ensure quality and consistency."

           # Update internal tracking
           Add partial_chapter_number to "pending_regeneration" list (internal workflow variable)

           # Update metadata.json:
           Read metadata.json
           Remove partial_chapter_number from partial_chapters array
           Add to generation_notes: "Regenerating partial Chapter [partial_chapter_number] ([word_count] words partial)"
           Write updated metadata.json

    End for each partial chapter

Else:
    # No partial chapters, proceed normally
    Display: "No partial chapters detected. Resuming from last completed chapter."
end if
```

**Summary after partial chapter handling**:

```
If pending_regeneration list is NOT empty:
    Display: "Partial Chapters to Regenerate: [list chapter numbers]

    These chapters will be regenerated before continuing with new chapters."
```

Continue to Resume Step 6.

---

### Resume Step 6: Determine Resume Point

**Identify where to start/resume chapter generation**:

```
Logic:

1. If pending_regeneration list is NOT empty:
   # Regenerate partial chapters first
   resume_chapter = min(pending_regeneration)
   resume_reason = "Regenerating partial chapter"

   Example: If pending_regeneration = [16, 18], resume_chapter = 16

2. Else if current_status == "continuity_error":
   # Previous session failed continuity validation
   # Resume at chapter AFTER last successful checkpoint

   Read metadata.json: continuity_checkpoints (e.g., [3, 6, 9, 12])
   last_checkpoint = max(continuity_checkpoints)
   resume_chapter = last_checkpoint + 1
   resume_reason = "Resolving continuity error from previous session"

   Display: "Previous session failed continuity validation at checkpoint [last_checkpoint].

   Resuming from Chapter [resume_chapter] to retry validation..."

3. Else if completed_chapters array is empty:
   # No chapters completed yet (plan approved but no chapters generated)
   resume_chapter = 1
   resume_reason = "Starting chapter generation (plan approved, no chapters generated yet)"

4. Else:
   # Normal resume: Continue from next chapter after last completed
   last_completed = max(completed_chapters)
   resume_chapter = last_completed + 1
   resume_reason = "Continuing from last completed chapter"

   If resume_chapter > total_chapters:
       # All chapters complete
       Display: "Story already complete! All [total_chapters] chapters have been generated.

       No additional chapters to generate."

       Update metadata.json: current_status = "complete"

       STOP execution (nothing to resume)
   end if
```

**Display resume summary to user**:

```
Resume Summary:

Story: '[story_title]'
Format: [format]
Total Chapters: [total_chapters]
Completed: [count of completed_chapters] chapters
Last Session: [last_session date]

Resume Point: Chapter [resume_chapter]
Reason: [resume_reason]

Progress:
[completed_chapters as list or range, e.g., "1-15"]

[If partial chapters regenerated]:
Regenerating Partial: [list partial chapter numbers]

[If continuity_error state]:
Continuity Status: Resolving previous validation failure

Resuming chapter generation...
```

Continue to Resume Step 7.

---

### Resume Step 7: Continue Chapter Generation

**Route to appropriate workflow step based on resume state**:

**If needs_character_building == true** (no character files found in Resume Step 3):

```
Display: "No character files detected.

Running Character Building Phase before resuming chapter generation..."

Jump to: Step 6 (Character Building Phase) of Multi-Agent Workflow

After Step 6 completes, proceed to Step 7 (Sequential Chapter Generation Loop)
Set loop counter: current_chapter = resume_chapter
```

**Else** (character files exist):

```
Display: "Character files loaded ✓

Proceeding directly to chapter generation..."

Jump to: Step 7 (Sequential Chapter Generation Loop) of Multi-Agent Workflow
Set loop counter: current_chapter = resume_chapter
```

**Loop counter initialization**:

```
current_chapter = resume_chapter (determined in Resume Step 6)

Example:
- If resume_chapter = 16, loop starts at Chapter 16
- If resume_chapter = 1, loop starts at Chapter 1
```

**Special handling for pending_regeneration chapters**:

```
When loop reaches a chapter in pending_regeneration list:
    # This chapter already has a file but needs complete regeneration

    Before spawning prose-writer agent (Step 7.1):

    1. Backup existing partial chapter:
       Use Bash tool:
       cp [story_directory]/chapters/chapter-[NN].md [story_directory]/chapters/chapter-[NN].md.partial-backup

    2. Display: "Regenerating Chapter [current_chapter] (partial backup saved)..."

    3. Proceed with normal prose generation (Step 7.1)
       The prose-writer agent will overwrite the partial file with complete chapter

    4. After successful quality check (Step 7.3 PASS):
       Remove current_chapter from pending_regeneration list
       Update metadata.json: completed_chapters += [current_chapter]
```

**Normal chapter generation loop**:

Proceed with standard Sequential Chapter Generation Loop (Step 7):
- 7.1: Spawn Prose Writer Agent
- 7.2: Spawn Quality Checker Agent
- 7.3: Handle Quality Check Result
- 7.4: Continuity Checkpoint (Optional)
- 7.5: Chapter Progress Update
- 7.6: Error Handling

**Loop continues until**:
- current_chapter > total_chapters (all chapters complete)
- User cancels generation
- Unrecoverable error occurs

**After loop completes**:

Jump to: Step 8 (Chapter Generation Complete) of Multi-Agent Workflow

---

### Resume Workflow Complete

Once Resume Step 7 routes to the Sequential Chapter Generation Loop, the resume operation is complete. The workflow continues with normal chapter generation until all remaining chapters are finished.

**Key Resume Features Implemented**:

✓ **REQ-F-35**: Detect existing .story-state/ directories
✓ **REQ-F-36**: Parse resume command with explicit plan file path
✓ **REQ-F-37**: Read story bible to understand current state
✓ **REQ-F-38**: Identify last completed chapter and continue from next
✓ **REQ-F-24**: Regenerate partial chapters completely
✓ **REQ-F-49**: Error handling for missing/empty directories
✓ **REQ-F-52**: Handle plan file conflicts with user choice
✓ **REQ-F-53**: Detect partial chapters and mark for regeneration

---

### Resume Error Scenarios

**Error 1: Missing .story-state/ directory**
```
Input: /write-story continue .story-state/NonExistent/PLAN.md

Result: "ERROR: Plan file not found: .story-state/NonExistent/PLAN.md

To start a new story instead:
/write-story [your story description]"
```

**Error 2: Corrupted metadata.json**
```
Input: /write-story continue .story-state/Story/PLAN.md

Detection: metadata.json exists but is not valid JSON

Result: "ERROR: Story bible incomplete - metadata.json is corrupted in .story-state/Story/

Options:
[Reinitialize] - Recreate metadata.json from existing PLAN.md
[Cancel] - Stop and check directory manually"
```

**Error 3: Story already complete**
```
Input: /write-story continue .story-state/Complete-Story/PLAN.md

Detection: current_status == "complete"

Result: "Story 'Complete Story' is already complete!

All 30 chapters have been generated.

Options:
[View Chapters] - List all chapter files
[Regenerate Chapter] - Select a specific chapter to regenerate
[Exit] - Nothing to do"
```

**Error 4: Directory traversal attempt**
```
Input: /write-story continue ../../../etc/passwd

Result: "ERROR: Invalid path: directory traversal not allowed. Path cannot contain '..' sequences.

Example of valid resume command:
/write-story continue .story-state/Cyberpunk-Rebellion/PLAN.md"
```

---

### Resume Example Scenarios

**Scenario 1: Clean Resume (No Partial Chapters)**

```
User Input: /write-story continue .story-state/Cyberpunk-Rebellion/PLAN.md

State:
- completed_chapters: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]
- partial_chapters: []
- total_chapters: 30
- current_status: "in_progress"

Resume Workflow:
1. Parse path: .story-state/Cyberpunk-Rebellion/PLAN.md ✓
2. Validate directory: .story-state/Cyberpunk-Rebellion/ exists ✓
3. Load state: 15 chapters complete, no partials ✓
4. No plan conflicts ✓
5. No partial chapters to handle ✓
6. Determine resume point: Chapter 16 (last_completed + 1)
7. Route to Step 7 (Sequential Chapter Generation Loop)
   - current_chapter = 16
   - Loop: Chapters 16-30

Output:
"Resume Summary:

Story: 'Cyberpunk Rebellion'
Format: Serialized
Total Chapters: 30
Completed: 15 chapters
Last Session: 2025-11-15

Resume Point: Chapter 16
Reason: Continuing from last completed chapter

Progress: 1-15

Resuming chapter generation..."
```

**Scenario 2: Resume with Partial Chapter**

```
User Input: /write-story continue .story-state/Dystopian-Novel/PLAN.md

State:
- completed_chapters: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]
- partial_chapters: [16]
- total_chapters: 30
- current_status: "in_progress"

Resume Workflow:
1. Parse path ✓
2. Validate directory ✓
3. Load state: 15 complete, 1 partial ✓
4. No plan conflicts ✓
5. Handle partial Chapter 16:
   - Read chapter-16.md: word_count = 847, status = "incomplete"
   - Decision: Regenerate completely
   - Add to pending_regeneration: [16]
   - Remove from partial_chapters array
   - Update metadata.json
6. Determine resume point: Chapter 16 (min of pending_regeneration)
7. Route to Step 7:
   - current_chapter = 16
   - When loop reaches 16: Backup partial, regenerate completely

Output:
"Partial Chapter Detected: Chapter 16

Status: incomplete
Word Count: 847 words
Title: The Breaking Point

This chapter was started but not completed in previous session.

Decision: Regenerating completely to ensure quality and consistency.

---

Resume Summary:

Story: 'Dystopian Novel'
Format: Serialized
Total Chapters: 30
Completed: 15 chapters
Last Session: 2025-11-14

Resume Point: Chapter 16
Reason: Regenerating partial chapter

Progress: 1-15
Regenerating Partial: 16

Resuming chapter generation..."
```

**Scenario 3: Resume After Continuity Error**

```
User Input: /write-story continue .story-state/Fantasy-Epic/PLAN.md

State:
- completed_chapters: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
- partial_chapters: []
- total_chapters: 30
- current_status: "continuity_error"
- continuity_checkpoints: [3, 6, 9]

Resume Workflow:
1. Parse path ✓
2. Validate directory ✓
3. Load state: 12 complete, current_status = "continuity_error" ✓
4. No plan conflicts ✓
5. No partial chapters ✓
6. Determine resume point:
   - current_status == "continuity_error"
   - last_checkpoint = max([3, 6, 9]) = 9
   - resume_chapter = 9 + 1 = 10
   - Reason: "Resolving continuity error from previous session"
7. Route to Step 7:
   - current_chapter = 10
   - Continuity validation will re-run at checkpoint 12 (next checkpoint)

Output:
"Previous session failed continuity validation at checkpoint 9.

Resuming from Chapter 10 to retry validation...

---

Resume Summary:

Story: 'Fantasy Epic'
Format: Serialized
Total Chapters: 30
Completed: 12 chapters
Last Session: 2025-11-13

Resume Point: Chapter 10
Reason: Resolving continuity error from previous session

Continuity Status: Resolving previous validation failure

Resuming chapter generation..."
```

**Scenario 4: Resume with Plan Conflict**

```
User Input: /write-story continue ~/Desktop/edited-plan.md

State:
- canonical_plan_path: .story-state/Novel/PLAN.md
- user_provided_plan_path: ~/Desktop/edited-plan.md
- Paths differ (conflict detected)

Resume Workflow:
1. Parse path: ~/Desktop/edited-plan.md ✓
2. Validate directory: Extract .story-state/Novel/ ✓
3. Load state ✓
4. Detect plan conflict:
   - canonical: .story-state/Novel/PLAN.md
   - provided: ~/Desktop/edited-plan.md
   - Ask user which to use
5. User selects: "Use Provided Plan"
6. Update workflow:
   - Backup old plan to PLAN.md.backup-20251116
   - Copy ~/Desktop/edited-plan.md to .story-state/Novel/PLAN.md
   - Increment version: 1.0.0 → 1.1.0
   - Update metadata.json notes
7. Continue with updated plan

Output:
"I detected you referenced a plan file that differs from the canonical story state plan. Which version should I use?

[Use Original Plan] - Continue with existing .story-state/Novel/PLAN.md
[Use Provided Plan] - Replace story state with ~/Desktop/edited-plan.md
[View Both Plans] - Show differences

---

User selects: [Use Provided Plan]

---

Plan updated ✓

Old plan backed up to: PLAN.md.backup-20251116
New plan version: 1.1.0

Proceeding with resume using updated plan...

Resume Summary: [continues normally]"
```

**Scenario 5: Resume from Plan Approval (No Chapters Yet)**

```
User Input: /write-story continue .story-state/New-Story/PLAN.md

State:
- completed_chapters: []
- partial_chapters: []
- total_chapters: 30
- current_status: "plan_approved"
- Character files: 0 (none exist)

Resume Workflow:
1. Parse path ✓
2. Validate directory ✓
3. Load state:
   - completed_chapters = []
   - No character files found → needs_character_building = true
4. No plan conflicts ✓
5. No partial chapters ✓
6. Determine resume point:
   - completed_chapters is empty
   - resume_chapter = 1
   - Reason: "Starting chapter generation (plan approved, no chapters generated yet)"
7. Route to Step 6 (Character Building Phase):
   - Build all character profiles first
   - Then proceed to Step 7 with current_chapter = 1

Output:
"Resume Summary:

Story: 'New Story'
Format: Serialized
Total Chapters: 30
Completed: 0 chapters
Last Session: 2025-11-16

Resume Point: Chapter 1
Reason: Starting chapter generation (plan approved, no chapters generated yet)

---

No character files detected.

Running Character Building Phase before resuming chapter generation...

[Proceeds to Character Building Phase]"
```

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

## Error Handling Summary

This section documents all error scenarios implemented per TASK-013, providing quick reference for recovery workflows and diagnostic information.

### Overview

Error handling is implemented across 7 critical failure scenarios (REQ-F-45 through REQ-F-53), with consistent patterns:
- **Detection**: Immediate validation after operations
- **Retry Logic**: One automatic retry for transient failures
- **Preservation**: In-memory state preserved on all failures
- **User Choice**: Clear options for recovery
- **Diagnostics**: Specific file paths, line numbers, and error details

### 1. Agent Spawn Failures (REQ-F-45)

**Scenario**: Task tool invocation fails when spawning any agent (concept-developer, character-builder, prose-writer, quality-checker, continuity-validator)

**Detection**:
- Task tool returns error instead of agent response
- Agent invocation timeout

**Recovery Workflow**:
1. Log error message from Task tool
2. Retry agent invocation ONCE with identical parameters
3. If second failure: Present user with options
   - [Retry Manually] - Simplified invocation with reduced context
   - [Skip Step] - Continue without this agent (may affect quality)
   - [Save and Exit] - Preserve state, resume later
   - [Cancel] - Stop generation entirely

**Diagnostic Information Provided**:
- Agent type (concept-developer, character-builder, prose-writer, quality-checker, continuity-validator)
- Chapter number (if applicable)
- Story directory path
- Task description
- Error message from both attempts
- Current workflow step

**Locations Implemented**:
- Step 2 (lines 330-370): concept-developer spawn
- Step 6 (lines 706-803): character-builder spawn
- Step 7.1 (lines 918-957): prose-writer spawn
- Step 7.2 (lines 1107-1148): quality-checker spawn
- Step 7.4 (lines 1412-1454): continuity-validator spawn

**Example Recovery**:
```
ERROR: prose-writer agent spawn failed twice for Chapter 5

Diagnostic Information:
- Agent type: prose-writer
- Chapter number: 5
- Story directory: .story-state/Cyberpunk-Rebellion/
- Task: Generate prose from Chapter 5 summary
- Error: Context window exhausted

Options:
[Retry Manually] - I'll attempt simplified agent invocation
[Skip Chapter] - Mark chapter 5 incomplete, continue to next chapter
[Save Progress and Exit] - Save current state, resume later
[Cancel Generation] - Stop chapter generation entirely
```

### 2. File Write Failures (REQ-F-47)

**Scenario**: Write/Edit tool operations fail due to filesystem errors (disk full, permissions, I/O errors)

**Detection**:
- After each Write/Edit tool invocation
- Use Bash tool to verify file exists and has content: `test -f [path] && test -s [path]`
- Check expected file size matches actual

**Recovery Workflow**:
1. Preserve in-memory content (do NOT lose generated data)
2. Report specific error details:
   - Exact file path that failed
   - Expected file size
   - Filesystem error message
   - Available disk space (if detectable)
3. Present user options:
   - [Retry Write] - Attempt Write tool again
   - [Save to Alternate Location] - Write to different directory
   - [Continue Without Update] - Keep old version (for metadata updates only)
   - [Cancel] - Stop operation

**Diagnostic Information Provided**:
- File path (absolute path)
- Operation being performed (initial write, update, chapter save)
- Expected file size
- Actual error message
- Preservation status (in-memory content available)

**Locations Implemented**:
- Step 1 (lines 210-264): metadata.json and quality-rubrics.md initial writes
- Step 5 (lines 577-604): metadata.json approval update
- Step 7.1 (lines 961-1001): Chapter file writes

**Example Recovery**:
```
ERROR: File write failed: .story-state/Cyberpunk-Rebellion/chapters/chapter-05.md

Diagnostic Information:
- File path: .story-state/Cyberpunk-Rebellion/chapters/chapter-05.md
- Operation: Chapter prose write
- Expected size: ~12,000 bytes (3,500 words)
- Error: No space left on device

The in-memory chapter content is preserved. Options:
[Retry Write] - Attempt to write file again
[Save to Alternate Location] - Write to different directory
[Cancel] - Stop generation
```

### 3. Corrupted File Validation (REQ-F-46)

**Scenario**: Story bible files (PLAN.md, character files, world-state files, metadata.json) have corrupted or malformed YAML/JSON structure

**Detection**:
- YAML frontmatter parsing fails (syntax error between --- delimiters)
- JSON parsing fails (syntax error in metadata.json)
- Required fields missing or wrong type

**Recovery Workflow**:

For YAML files (PLAN.md, character files):
1. Attempt to parse frontmatter
2. If parse fails: Report file path and line number
3. Present options:
   - [View File] - Show raw content for inspection
   - [Regenerate] - Delete corrupted file and retry agent
   - [Use Backup] - Restore from .backup-[timestamp] if available
   - [Edit Manually] - User fixes YAML syntax
   - [Cancel] - Stop operation

For JSON files (metadata.json):
1. Attempt to parse JSON
2. If parse fails: Report file path and error
3. Present options:
   - [View File] - Show raw content
   - [Recreate from PLAN.md] - Rebuild from PLAN.md and chapter scans
   - [Edit Manually] - User fixes JSON syntax
   - [Cancel] - Stop operation

For missing/invalid fields:
- Use default values and continue
- Log WARNING with field name and default used
- Continue operation with degraded data

**Diagnostic Information Provided**:
- File path (absolute)
- Line number where parse failed (if available)
- YAML/JSON syntax error details
- Field name and expected type (for type errors)
- Available backup files

**Locations Implemented**:
- Step 3 (lines 384-448): PLAN.md frontmatter validation (initial generation)
- Step 6 (lines 781-803): Character file frontmatter validation
- Resume Step 3 (lines 2167-2236): metadata.json validation
- Resume Step 3 (lines 2261-2331): PLAN.md frontmatter validation (resume)

**Example Recovery**:
```
ERROR: Corrupted YAML frontmatter in PLAN.md

File: .story-state/Cyberpunk-Rebellion/PLAN.md
Error: Line 8: mapping values are not allowed in this context

The PLAN.md file has invalid YAML syntax in its frontmatter section.

This may have occurred due to:
- Manual editing with syntax errors
- File corruption
- Incomplete write operation

Options:
[View File] - Show me the raw file content to identify the issue
[Use Backup] - Restore from PLAN.md.backup-2025-11-15 if available
[Edit Manually] - I'll fix the YAML syntax myself
[Cancel] - Stop generation
```

### 4. Invalid User Edits (REQ-F-48)

**Scenario**: User manually edits story bible files and introduces invalid YAML/JSON syntax or incorrect field values

**Detection**:
- Same as REQ-F-46 (corrupted file validation)
- Triggered when resuming or re-reading user-edited files
- Field type mismatches (e.g., total_chapters is string instead of integer)

**Recovery Workflow**:
1. Validate YAML/JSON on every file read
2. Report formatting errors with line numbers
3. Continue with valid portions where possible:
   - Use default values for missing fields
   - Attempt type conversion for mismatched types
   - Log warnings for all corrections applied
4. Show user which fields were invalid and what defaults were used

**Diagnostic Information Provided**:
- File path edited by user
- Line numbers of syntax errors
- Field names with type mismatches
- Default values substituted
- Warning messages for each correction

**Locations Implemented**:
- Same as REQ-F-46 (validation applies to all file reads)
- Step 3 (lines 416-447): PLAN.md field validation
- Resume Step 3 (lines 2204-2235): metadata.json field validation
- Resume Step 3 (lines 2298-2330): PLAN.md field validation

**Example Recovery**:
```
WARNING: PLAN.md has invalid field values

File: .story-state/Cyberpunk-Rebellion/PLAN.md

Issues found:
- Line 5: Field 'total_chapters' has incorrect type
  Expected: integer
  Found: string ("30 chapters")
  Attempting conversion... SUCCESS (extracted 30)

- Line 7: Field 'continuity_checkpoint_interval' missing
  Using default value: 3

Proceeding with corrected values. Consider editing PLAN.md to fix these issues.
```

### 5. Empty Chapter Generation (REQ-F-50)

**Scenario**: prose-writer agent produces empty output or insufficient content (< 100 words)

**Detection**:
- After prose-writer completes, read chapter file
- Extract word_count from frontmatter
- If word_count < 100: Trigger empty chapter handling

**Recovery Workflow**:
1. Log error with current word count
2. Retry prose-writer ONCE with explicit instruction:
   - "CRITICAL: Generate substantial prose. Previous attempt produced only [word_count] words."
   - Target minimum 3000 words
3. If still empty after retry: Escalate to user
   - [Retry with minimal context] - Load only current chapter summary
   - [Skip chapter] - Mark incomplete, continue to next
   - [Split session] - Save progress, resume in new session
   - [Cancel generation] - Stop and review PLAN.md

**Diagnostic Information Provided**:
- Chapter number
- Actual word count produced
- Possible causes (context exhausted, sparse summary, agent failure)
- Retry status

**Locations Implemented**:
- Step 7.1 (lines 1003-1008): Detection
- Step 7.6 (lines 1617-1657): Full handling with retry logic

**Example Recovery**:
```
ERROR: Chapter 23 generated empty or insufficient content (87 words).

This may indicate:
- Context limit issue (too many previous chapters loaded)
- Prose-writer agent failure
- Insufficient PLAN.md chapter summary detail

Retrying with explicit instruction to generate substantial prose...

[After retry still fails:]

ERROR: Chapter 23 generation produced empty output after retry.

Possible causes:
- Context window exhausted (too many previous chapters loaded)
- PLAN.md chapter summary too sparse
- Agent invocation failure

Options:
[Retry with minimal context] - Load only Chapter 23 summary, no previous chapters
[Skip chapter] - Mark incomplete, continue to next chapter
[Split session] - Save progress, resume in new session with fresh context
[Cancel generation] - Stop and review PLAN.md chapter summary detail
```

### 6. Plan File Conflicts (REQ-F-52)

**Scenario**: When resuming, user provides plan file path that differs from canonical .story-state/[Story]/PLAN.md (e.g., user edited copy outside directory)

**Detection**:
- Resume Step 4 (lines 2429-2550)
- Compare user-provided plan path with canonical_plan_path
- If paths differ: User may have edited alternate version

**Recovery Workflow**:
1. Ask user which version to use as source of truth:
   - [Use Original Plan] - Continue with .story-state/[Story]/PLAN.md
   - [Use Provided Plan] - Replace story state with provided file
   - [View Both Plans] - Show differences
   - [Cancel Resume] - Stop and let user resolve manually

2. If "Use Provided Plan":
   - Read provided file
   - Increment version number (e.g., 1.0.0 → 1.1.0)
   - Backup existing canonical plan
   - Write new plan to canonical location
   - Update metadata.json generation_notes

**Diagnostic Information Provided**:
- Canonical plan path
- User-provided plan path
- Version numbers of both files
- Last modified dates

**Locations Implemented**:
- Resume Step 4 (lines 2429-2550): Complete conflict detection and resolution

**Example Recovery**:
```
Plan Conflict Detected

I detected you referenced a plan file that differs from the canonical story state plan.

Canonical: .story-state/Cyberpunk-Rebellion/PLAN.md (v1.0.0, modified 2025-11-10)
Provided: /home/user/edited-plan.md (modified 2025-11-15)

Which version should I use?
[Use Original Plan] - Continue with existing .story-state/Cyberpunk-Rebellion/PLAN.md
[Use Provided Plan] - Replace story state with provided plan file (will increment to v1.1.0)
[View Both Plans] - Show differences between the two files
[Cancel Resume] - Stop and let me resolve manually
```

### 7. Chapter Write Failures (REQ-F-53)

**Scenario**: Chapter file write operation fails mid-novel, requiring partial progress preservation and retry on resume

**Detection**:
- After prose-writer completes, verify chapter file exists
- Use Bash tool: `test -f [chapter_file_path]`
- If file missing: Chapter write failed

**Recovery Workflow**:
1. Mark chapter as incomplete in metadata.json:
   - Add chapter number to partial_chapters array
   - Add to generation_notes: "Chapter [N] write failed - marked for retry on resume"
2. Preserve prose content in memory (do NOT lose it)
3. Present options:
   - [Retry Write Now] - Attempt Write tool again immediately
   - [Continue to Next Chapter] - Mark incomplete, retry on resume
   - [Save and Exit] - Stop generation, resume in new session
   - [Cancel] - Stop entirely

On Resume:
- Resume Step 5 (lines 2551-2686): Detect partial_chapters
- Re-generate missing chapters using prose-writer
- Remove from partial_chapters when successful

**Diagnostic Information Provided**:
- Chapter number that failed
- Expected file path
- Filesystem error (if available)
- In-memory preservation status
- partial_chapters list in metadata.json

**Locations Implemented**:
- Step 7.1 (lines 961-1001): Chapter write failure detection
- Resume Step 5 (lines 2551-2686): Partial chapter retry logic

**Example Recovery**:
```
ERROR: prose-writer agent completed but chapter file not found

File expected: .story-state/Cyberpunk-Rebellion/chapters/chapter-12.md
File status: Not found

This may indicate:
- Agent write operation failed (REQ-F-47)
- File path mismatch
- Filesystem error during write

Retrying prose-writer invocation (Attempt 2 of 2)...

[After retry fails:]

Chapter file write failed after retry.

Marking Chapter 12 as incomplete in metadata.json (REQ-F-53)

Options:
[Continue to Next Chapter] - Mark incomplete, retry on resume
[Save and Exit] - Stop generation, resume in new session
[Cancel Generation] - Stop entirely
```

### Error Handling Best Practices

When implementing error recovery:

1. **Always preserve in-memory state** - Never lose generated content
2. **Provide specific diagnostics** - File paths, line numbers, error messages
3. **Retry once automatically** - For transient failures (network, agent spawn)
4. **Escalate to user clearly** - Show options with consequences explained
5. **Update metadata.json** - Track all failures in generation_notes
6. **Enable resume** - All failures should allow resume from last good state

### Testing Error Scenarios

To test error handling:

1. **Agent Spawn Failures**: Invoke with invalid agent name
2. **File Write Failures**: Fill disk before generation
3. **Corrupted YAML**: Manually break frontmatter syntax
4. **Empty Chapters**: Edit PLAN.md chapter summary to be too sparse
5. **Plan Conflicts**: Copy PLAN.md outside .story-state/, edit it, resume with copy
6. **Chapter Write Failures**: Remove write permissions from chapters/ directory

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
