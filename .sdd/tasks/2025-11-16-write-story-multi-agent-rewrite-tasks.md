---
specification: [.sdd/specs/2025-11-16-write-story-multi-agent-rewrite.md](./../specs/2025-11-16-write-story-multi-agent-rewrite.md)
plan: [.sdd/plans/2025-11-16-write-story-multi-agent-rewrite-plan.md](./../plans/2025-11-16-write-story-multi-agent-rewrite-plan.md)
status: Ready for Implementation
version: 1.0.0
created: 2025-11-16
last_updated: 2025-11-16
authored_by:
  - Ronald Roy <gsdwig@gmail.com>
---

# Write-Story Multi-Agent Rewrite - Task Breakdown

## Task Summary
Total: 15 tasks | Complexity Distribution: 3×S, 8×M, 4×L

## Phase 1: Foundation & Story Bible Schema

### TASK-001: Define Story Bible Directory Structure and Schemas
**Priority**: Critical | **Complexity**: M | **Dependencies**: None

**Description**: Manually create reference documentation defining the `.story-state/` directory structure and all markdown file schemas (PLAN.md, character files, world-state files, plot-threads, metadata.json, quality-rubrics.md). This serves as the contract for all agent outputs and orchestrator file operations.

**Acceptance Criteria**:
- [ ] Schema documentation exists in `story-engine-wyrd/docs/story-bible-schema.md`
- [ ] PLAN.md schema documented with YAML frontmatter fields and markdown sections
- [ ] Character file schema documented with required sections (Core Traits, Physical Description, Character Arc, Relationships, Scenes)
- [ ] metadata.json schema documented with all tracking fields
- [ ] quality-rubrics.md schema documented with 6 rubric categories per plan
- [ ] Directory structure diagram included showing part-based and flat chapter organization

**Files**: Create: `story-engine-wyrd/docs/story-bible-schema.md`

**Validation**: Manual review that schema covers all data model requirements from plan (TD-2); schema can be used to write validation scripts later

---

### TASK-002: Implement Story Bible Directory Initialization
**Priority**: Critical | **Complexity**: M | **Dependencies**: TASK-001

**Description**: Create utility functions to initialize `.story-state/[Story-Title]/` directory structure with subdirectories (characters/, world-state/, plot-threads/, chapters/) and starter files (metadata.json, quality-rubrics.md). Handles directory name sanitization per security measures in plan.

**Acceptance Criteria**:
- [ ] Function creates all required subdirectories
- [ ] Sanitizes story title for directory names (removes special chars, limits length)
- [ ] Creates metadata.json with initial values (status: "in_progress", completed_chapters: 0)
- [ ] Creates quality-rubrics.md with default 6-category rubric template
- [ ] Prevents directory traversal attacks: rejects paths containing '..' with error message 'Invalid path: directory traversal not allowed'
- [ ] Returns error if directory already exists (prevents accidental overwrite)

**Files**: Create: `story-engine-wyrd/utils/story-bible-init.md` (utility documentation/implementation guide)

**Validation**: Manually test with various story titles including edge cases (special characters, very long names, paths with `..`); verify directory structure created matches schema from TASK-001

---

## Phase 2: Agent Definitions

### TASK-003: Create Concept Developer Agent
**Priority**: Critical | **Complexity**: L | **Dependencies**: TASK-001

**Description**: Define `concept-developer.md` agent that generates PLAN.md from user input (natural language, plot files, or sparse outlines). Agent loads narrative-structure theory, fills gaps in sparse plans, questions inconsistencies, and outputs complete chapter-by-chapter outline with frontmatter matching schema.

**Acceptance Criteria**:
- [ ] Agent markdown file exists in `story-engine-wyrd/agents/concept-developer.md`
- [ ] Agent loads `story-engine-reference` skill to access narrative-structure theory
- [ ] Agent loads world/lens files based on user specification
- [ ] Agent generates PLAN.md with valid YAML frontmatter (title, world, lens, format, total_chapters, part_structure)
- [ ] Agent generates chapter summaries with required fields (Purpose, Events, Character Arcs, Word Count Target)
- [ ] Agent fills gaps when input is sparse (generates supporting cast, world mechanics, act structure)
- [ ] Agent prompts user with specific contradiction identified (e.g., "Chapter 5 shows character escapes but Chapter 6 shows character imprisoned") and waits for resolution before proceeding (per REQ-F-6)
- [ ] Agent outputs files using Write tool to `.story-state/[Story]/PLAN.md`

**Files**: Create: `story-engine-wyrd/agents/concept-developer.md`

**Validation**: Manually invoke agent with all three input types (natural language, plot file, sparse outline); inspect generated PLAN.md for schema compliance, gap filling, and contradiction detection behavior

---

### TASK-004: Create Character Builder Agent
**Priority**: Critical | **Complexity**: M | **Dependencies**: TASK-001

**Description**: Define `character-builder.md` agent that generates character profile files from PLAN.md character descriptions. Agent loads character-development theory, creates files following character schema with Core Traits, Physical Description, Character Arc, and Relationships sections.

**Acceptance Criteria**:
- [ ] Agent markdown file exists in `story-engine-wyrd/agents/character-builder.md`
- [ ] Agent loads `story-engine-reference` skill to access character-development theory
- [ ] Agent reads PLAN.md to understand character roles in narrative
- [ ] Agent generates character files with valid YAML frontmatter (name, role, created, last_updated)
- [ ] Agent generates all required sections per character schema
- [ ] Agent can be invoked multiple times for different characters (protagonist, antagonist, supporting)
- [ ] Agent outputs to `.story-state/[Story]/characters/[role]-[name].md`

**Files**: Create: `story-engine-wyrd/agents/character-builder.md`

**Validation**: Manually spawn agent 5 times for different characters; inspect character files for schema compliance and distinct character information

---

### TASK-005: Create Prose Writer Agent
**Priority**: Critical | **Complexity**: L | **Dependencies**: TASK-001, TASK-002

**Description**: Define `prose-writer.md` agent that generates chapter prose from PLAN.md chapter summary, character files, and previous chapters (last 3 for context). Agent loads prose-craft and dialogue-voice theory, targets word count per format, respects chapter length cap (10k words), outputs markdown chapter files.

**Acceptance Criteria**:
- [ ] Agent markdown file exists in `story-engine-wyrd/agents/prose-writer.md`
- [ ] Agent loads `story-engine-reference` skill to access prose-craft and dialogue-voice theory
- [ ] Agent reads PLAN.md for current chapter summary
- [ ] Agent reads character files for voice/personality consistency
- [ ] Agent reads last 3 completed chapters for narrative continuity
- [ ] Agent generates prose targeting word count from chapter summary
- [ ] Agent flags if chapter exceeds 10k words (REQ-F-54)
- [ ] Agent outputs to `.story-state/[Story]/chapters/chapter-NN.md` or `.story-state/[Story]/part-N/chapter-NN.md` if part structure exists

**Files**: Create: `story-engine-wyrd/agents/prose-writer.md`

**Validation**: Manually test with various formats (flash, short, epic); verify word count targeting, 10k cap flagging behavior, and correct context loading (last 3 chapters)

---

### TASK-006: Create Quality Checker Agent
**Priority**: High | **Complexity**: M | **Dependencies**: TASK-001

**Description**: Define `quality-checker.md` agent that validates chapter prose against quality-rubrics.md checklist. Agent reads chapter file and rubrics, validates each criterion (world consistency, character voice, prose clarity, dialogue authenticity, plot logic, thematic alignment), outputs pass/fail with specific issues flagged.

**Acceptance Criteria**:
- [ ] Agent markdown file exists in `story-engine-wyrd/agents/quality-checker.md`
- [ ] Agent reads `.story-state/[Story]/quality-rubrics.md` for validation criteria
- [ ] Agent reads chapter file to validate
- [ ] Agent reads character files and world-state files for consistency checks
- [ ] Agent validates against all 6 rubric categories per REQ-F-23
- [ ] Agent outputs validation report with specific line references for failures
- [ ] Agent returns pass/fail status

**Files**: Create: `story-engine-wyrd/agents/quality-checker.md`

**Validation**: Manually test with intentionally flawed chapters (character voice inconsistency, world rule violation, unclear prose); verify agent detects and reports issues

---

### TASK-007: Create Continuity Validator Agent
**Priority**: High | **Complexity**: L | **Dependencies**: TASK-001

**Description**: Define `continuity-validator.md` agent that detects contradictions across chapters using Grep tool for pattern matching. Agent cross-references character files, world-state files, timeline files, searches for character trait changes, world rule violations, timeline contradictions, plot holes. Outputs detected issues with chapter:line references.

**Acceptance Criteria**:
- [ ] Agent markdown file exists in `story-engine-wyrd/agents/continuity-validator.md`
- [ ] Agent uses Grep tool to search chapters for character names + trait keywords
- [ ] Agent validates character traits against canonical character files
- [ ] Agent validates world mechanics against canonical world-state files
- [ ] Agent validates timeline chronology against timeline.md
- [ ] Agent detects plot thread contradictions (active thread resolved, resolved thread reappears)
- [ ] Agent outputs contradiction report with chapter numbers and line references per REQ-F-27
- [ ] Agent runs on configurable chapter intervals (default: every 3 chapters)

**Files**: Create: `story-engine-wyrd/agents/continuity-validator.md`

**Validation**: Manually plant contradictions via file edits (eye color "brown" ch. 3 → "blue" ch. 6, character dies ch. 5 but appears ch. 8, timeline date inconsistency); verify agent detects all contradiction types with correct chapter:line references

---

## Phase 3: Orchestration Workflow

### TASK-008: Implement Input Parsing and Format Detection
**Priority**: Critical | **Complexity**: M | **Dependencies**: None

**Description**: Update `/write-story` command to parse three input types (natural language, file references, resume commands). Detects story format from signals ("30+ chapter" → Epic/Serialized), confirms with user. Handles resume detection via `continue .story-state/[Story]/PLAN.md` syntax.

**Acceptance Criteria**:
- [ ] Command detects natural language input (no file path) per REQ-F-1
- [ ] Command detects file reference input (path ending in .md) per REQ-F-2, REQ-F-3
- [ ] Command detects resume operation via "continue" keyword per REQ-F-7, REQ-F-36
- [ ] Command extracts format signals ("30+ chapter", "epic", "serialized") and asks user to confirm per REQ-F-4
- [ ] Command sanitizes story title for directory creation
- [ ] Command validates file paths exist before proceeding
- [ ] Command rejects paths with '..' and returns error message 'Invalid path: directory traversal not allowed'

**Files**: Modify: `story-engine-wyrd/commands/write-story.md`

**Validation**: Manually test all three input types (natural language, file reference, resume); verify format detection with various phrasings; verify path validation and security checks

---

### TASK-009: Implement Plan Generation and Approval Workflow
**Priority**: Critical | **Complexity**: M | **Dependencies**: TASK-003, TASK-002, TASK-008

**Description**: Orchestrator spawns concept-developer agent, retrieves PLAN.md output, presents to user for approval. Handles plan editing loop (user requests changes → re-spawn concept-developer with modifications → re-approve). Saves approved plan to story bible.

**Acceptance Criteria**:
- [ ] Orchestrator spawns concept-developer agent with user input via Task tool
- [ ] Orchestrator reads generated PLAN.md from `.story-state/` directory
- [ ] Orchestrator presents plan to user for approval per REQ-F-31
- [ ] Orchestrator handles user requested changes (re-spawn concept-developer with edit instructions)
- [ ] Orchestrator saves approved PLAN.md to story bible
- [ ] Orchestrator updates metadata.json with approval timestamp
- [ ] Orchestrator does NOT proceed to chapter generation until plan approved

**Files**: Modify: `story-engine-wyrd/commands/write-story.md`

**Validation**: Manually test approval loop with user-requested changes; verify plan not saved until approved; verify metadata updated correctly

---

### TASK-010: Implement Sequential Chapter Generation with Quality Checks
**Priority**: Critical | **Complexity**: L | **Dependencies**: TASK-004, TASK-005, TASK-006, TASK-009

**Description**: Orchestrator implements chapter generation loop: for each chapter, spawn character-builder (if needed), spawn prose-writer, spawn quality-checker. Retry chapter generation if quality check fails. Save chapter to `.story-state/` after passing quality check. Update metadata.json after each chapter.

**Acceptance Criteria**:
- [ ] Orchestrator generates chapters sequentially in story order per REQ-F-21
- [ ] Orchestrator spawns character-builder for new characters before first chapter
- [ ] Orchestrator spawns prose-writer with chapter number and context (PLAN.md, character files, last 3 chapters)
- [ ] Orchestrator spawns quality-checker after prose generation per REQ-F-22
- [ ] Orchestrator retries prose generation if quality check fails
- [ ] Orchestrator saves chapter file after quality check passes
- [ ] Orchestrator updates metadata.json completed_chapters count after each save
- [ ] Orchestrator does NOT require per-chapter user approval per REQ-F-32
- [ ] Orchestrator handles empty chapter generation per REQ-F-50 (log, retry, escalate)

**Files**: Modify: `story-engine-wyrd/commands/write-story.md`

**Validation**: Manually generate 10-chapter story; verify sequential generation, quality checks run after each chapter, metadata updates, no per-chapter approval prompts

---

### TASK-011: Implement Continuity Checkpoint Workflow
**Priority**: High | **Complexity**: M | **Dependencies**: TASK-007, TASK-010

**Description**: Orchestrator triggers continuity-validator agent every 3 chapters (configurable). Handles contradiction resolution: auto-correct simple issues (update character file), present options for complex issues (revise chapter, mark intentional). Blocks next chapter generation until contradictions resolved per REQ-F-28.

**Acceptance Criteria**:
- [ ] Orchestrator runs continuity-validator every 3 chapters per REQ-F-26
- [ ] Orchestrator reads continuity checkpoint interval from PLAN.md frontmatter (default: 3)
- [ ] Orchestrator spawns continuity-validator with chapter range (e.g., chapters 1-3, 4-6)
- [ ] Orchestrator auto-corrects simple contradictions (update character file with canonical trait)
- [ ] Orchestrator presents user options for complex contradictions per REQ-F-51 (revise ch. X, revise ch. Y, mark intentional)
- [ ] Orchestrator blocks next chapter generation until contradictions resolved
- [ ] Orchestrator logs all resolutions in metadata.json (quality_issues_found, quality_issues_resolved)

**Files**: Modify: `story-engine-wyrd/commands/write-story.md`

**Validation**: Manually plant contradictions at chapter 6, verify checkpoint at chapter 6 detects issues, verify user presented with resolution options, verify generation blocks until resolved

---

## Phase 4: Session Resumption & Error Handling

### TASK-012: Implement Resume Operation from Story Bible
**Priority**: High | **Complexity**: M | **Dependencies**: TASK-002, TASK-008

**Description**: Orchestrator handles resume command by reading plan file path, loading story bible (metadata.json, PLAN.md, character files, world-state), identifying last completed chapter, continuing generation from next chapter. Handles partial chapter completion (detect incomplete, regenerate).

**Acceptance Criteria**:
- [ ] Orchestrator parses resume command: `/write-story continue .story-state/[Story]/PLAN.md` per REQ-F-36
- [ ] Orchestrator reads metadata.json to identify last completed chapter per REQ-F-38
- [ ] Orchestrator reads PLAN.md to understand narrative structure per REQ-F-37
- [ ] Orchestrator reads all character files and world-state files for context
- [ ] Orchestrator detects partial chapters (metadata.json marks incomplete) per REQ-F-24, REQ-F-53
- [ ] Orchestrator regenerates partial chapters completely before continuing
- [ ] Orchestrator continues from next chapter after last completed
- [ ] Orchestrator detects missing `.story-state/` directory and reports error per REQ-F-49

**Files**: Modify: `story-engine-wyrd/commands/write-story.md`

**Validation**: Manually generate 15 chapters, exit session, resume with `/write-story continue`, verify continues from chapter 16; manually test partial chapter detection and regeneration

---

### TASK-013: Implement Error Handling and File I/O Resilience
**Priority**: High | **Complexity**: M | **Dependencies**: TASK-010, TASK-012

**Description**: Add error handling for agent spawn failures (REQ-F-45), file I/O failures (REQ-F-47, REQ-F-53), corrupted story bible files (REQ-F-46), empty chapter generation (REQ-F-50), plan file conflicts (REQ-F-52), invalid user edits (REQ-F-48). Preserve partial progress on failures.

**Acceptance Criteria**:
- [ ] Agent spawn failures: retry once, report diagnostic info per REQ-F-45
- [ ] File write failures: preserve in-memory state, report specific file path and error per REQ-F-47
- [ ] Chapter write failures: mark chapter incomplete in metadata.json, retry on resume per REQ-F-53
- [ ] Corrupted YAML frontmatter: validate on load, report file path and line number, continue with valid portions per REQ-F-46
- [ ] Empty chapter generation: log error, retry once, escalate to user per REQ-F-50
- [ ] Plan file conflicts: ask user which to use as source of truth per REQ-F-52
- [ ] Invalid user edits: validate YAML on load, report formatting errors, continue with valid portions per REQ-F-48

**Files**: Modify: `story-engine-wyrd/commands/write-story.md`

**Validation**: Manually simulate all 7 error types (agent spawn failure, file write failure, chapter write failure, corrupted YAML, empty chapter, plan file conflict, invalid user edit); verify graceful handling, appropriate error messages, and partial progress preservation for each scenario

---

## Phase 5: Supporting Features & Polish

### TASK-014: Create Review-Story Command for On-Demand Continuity Check
**Priority**: Medium | **Complexity**: S | **Dependencies**: TASK-007

**Description**: Implement `/review-story` command that spawns continuity-validator agent on demand. Accepts story directory path as parameter, validates all chapters, reports findings without blocking generation.

**Acceptance Criteria**:
- [ ] Command exists as `/review-story` per REQ-F-43
- [ ] Command accepts story directory path parameter per REQ-F-44
- [ ] Command spawns continuity-validator agent with all chapters
- [ ] Command presents validation report to user
- [ ] Command does NOT block story generation (informational only)

**Files**: Create: `story-engine-wyrd/commands/review-story.md`

**Validation**: Manually generate 20 chapters, run `/review-story .story-state/Story/`, verify continuity report generated without affecting story state or blocking generation

---

### TASK-015: Create Story Compilation Skill
**Priority**: Medium | **Complexity**: S | **Dependencies**: TASK-010

**Description**: Create story compilation skill with SKILL.md manifest and implementation logic that stitches chapter files into single full novel document with title page, table of contents, all chapters in order, story metadata. Preserves chapter breaks and formatting. Saves as `.story-state/[Story]/[Story]-FULL.md`.

**Acceptance Criteria**:
- [ ] Skill exists in `story-engine-wyrd/skills/story-compiler/SKILL.md` per REQ-F-39
- [ ] Skill reads all chapter files in sequential order
- [ ] Skill generates title page from PLAN.md metadata
- [ ] Skill generates table of contents with chapter titles per REQ-F-40
- [ ] Skill preserves chapter breaks and markdown formatting per REQ-F-41
- [ ] Skill outputs to `.story-state/[Story]/[Story]-FULL.md` per REQ-F-42
- [ ] Skill handles part-based structure (reads from part-N/ subdirectories)

**Files**: Create: `story-engine-wyrd/skills/story-compiler/SKILL.md`

**Validation**: Manually generate 10-chapter story, invoke compilation skill, verify FULL.md contains all chapters in correct order with title page and table of contents

---

## Dependency Graph
```
TASK-001 (Story Bible Schema)
   ├─> TASK-002 (Directory Init)
   │      ├─> TASK-005 (Prose Writer)
   │      ├─> TASK-012 (Resume Operation)
   │      └─> TASK-009 (Plan Approval)
   ├─> TASK-003 (Concept Developer)
   │      └─> TASK-009 (Plan Approval)
   ├─> TASK-004 (Character Builder)
   │      └─> TASK-010 (Chapter Generation Loop)
   ├─> TASK-005 (Prose Writer)
   │      └─> TASK-010 (Chapter Generation Loop)
   ├─> TASK-006 (Quality Checker)
   │      └─> TASK-010 (Chapter Generation Loop)
   └─> TASK-007 (Continuity Validator)
          ├─> TASK-011 (Continuity Checkpoints)
          └─> TASK-014 (Review-Story Command)

TASK-008 (Input Parsing)
   ├─> TASK-009 (Plan Approval)
   └─> TASK-012 (Resume Operation)

TASK-009 (Plan Approval)
   └─> TASK-010 (Chapter Generation Loop)

TASK-010 (Chapter Generation Loop)
   ├─> TASK-011 (Continuity Checkpoints)
   ├─> TASK-013 (Error Handling)
   └─> TASK-015 (Compilation Skill)

TASK-012 (Resume Operation)
   └─> TASK-013 (Error Handling)
```

## Implementation Order

**Phase 1 - Foundation** (1×M): TASK-001, TASK-002
- Establish story bible schema and directory initialization
- **Estimated effort**: 1-2 days

**Phase 2 - Agent Definitions** (5×M/L): TASK-003, TASK-004, TASK-005, TASK-006, TASK-007
- Create all 5 specialized agents
- Can be partially parallelized (concept-developer must complete first for testing, others can overlap)
- **Estimated effort**: 4-6 days

**Phase 3 - Core Orchestration** (3×M/L): TASK-008, TASK-009, TASK-010, TASK-011
- Implement main workflow: input parsing → plan approval → chapter generation → continuity checks
- **Sequential dependencies** - must be done in order
- **Estimated effort**: 5-7 days

**Phase 4 - Resilience** (2×M): TASK-012, TASK-013
- Resume operations and error handling
- **Estimated effort**: 2-3 days

**Phase 5 - Polish** (2×S): TASK-014, TASK-015
- Supporting commands and compilation
- Can be parallelized
- **Estimated effort**: 1 day

**Total estimated effort**: 13-19 days

## Notes

### Parallelization Opportunities
- **Phase 2**: TASK-004, TASK-005, TASK-006, TASK-007 can be developed concurrently after TASK-003 provides PLAN.md structure for testing
- **Phase 5**: TASK-014 and TASK-015 are completely independent

### Critical Path
TASK-001 → TASK-002 → TASK-003 → TASK-009 → TASK-010 → TASK-011 → TASK-012 → TASK-013
- This is the minimum sequence to deliver core functionality (novel generation with resumption)
- Phase 5 tasks add convenience features but are not blocking

### Validation Strategy
**Note**: Since commands, skills, and agents are markdown prompt files (not executable code), validation is manual rather than automated unit tests.

- **Per-task validation**: Each task has specific acceptance criteria and manual validation scenarios in "Validation" field
- **Validation scripts**: Can be written to check story bible schemas (YAML frontmatter, required fields, data types)
- **Manual test milestones**:
  - After TASK-010: End-to-end 10-chapter story generation (verify workflow completes)
  - After TASK-012: Resume after interruption (verify correct context loading)
  - After TASK-013: Error resilience suite (simulate all 7 error types)
- **Example artifacts**: Maintain golden test case story bibles (10-chapter mystery, partial 30-chapter epic) as references
- **Acceptance test mapping**: All 10 spec acceptance tests covered by task completion

### Story Bible Size Monitoring
- REQ-F-55 monitoring implemented in TASK-013 (warning at 100 characters, 200 locations)
- Informational only, does not block generation

### Open Questions from Plan
Carry forward to implementation phase:
- Part structure detection: Auto-detect from chapter count or require user specification?
- Continuity checkpoint interval: Fixed at 3 or configurable per story?
- Prose-writer context: Last 3 chapters sufficient or dynamic based on plot complexity?
- Quality rubric templates: Generic or genre-specific?
- Final read-through chunking: Batches of 3 or sequential one-by-one?

---

**Next Phase**: Once approved, use `/spiral-grove:implementation` to begin executing tasks with progress tracking in `.sdd/progress/` documents.
