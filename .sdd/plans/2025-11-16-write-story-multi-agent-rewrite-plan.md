---
specification: [.sdd/specs/2025-11-16-write-story-multi-agent-rewrite.md](./../specs/2025-11-16-write-story-multi-agent-rewrite.md)
status: Approved
version: 1.0.0
created: 2025-11-16
last_updated: 2025-11-16
authored_by:
  - Ronald Roy <gsdwig@gmail.com>
---

# Write-Story Multi-Agent Rewrite - Technical Plan

## Overview

This plan transforms `/write-story` from a single-context three-phase workflow into a multi-agent orchestration system capable of generating novel-length works (30+ chapters) across multiple sessions. The current implementation loads theory context in a single workflow and relies on the conceptually fictional "mental release" of context. The new architecture delegates all creative work to specialized agents that communicate via persistent file artifacts in `.story-state/` directories.

The orchestrator coordinates five agent types: concept developers (plot/theme), character builders (personas/arcs), prose writers (narrative execution), quality checkers (rubric validation), and continuity validators (consistency across chapters). This enables incremental chapter generation with automatic checkpoints, session resumption from disk state, and quality validation at chapter and multi-chapter intervals—all requirements for managing context across 30+ chapters and multiple user sessions.

## Architecture

### System Context

Story Engine Wyrd currently operates as a Claude Code plugin with:
- **Commands**: `/write-story`, `/plan-plot`, `/develop-character` (markdown files in `commands/`)
- **Skills**: `story-engine-reference` (passive reference library)
- **Theory modules**: Narrative structure, character development, prose craft, dialogue/voice
- **Worlds**: 8 fictional universes (Telvaren, Valdris, Virelan, etc.)
- **Lenses**: 4 genre transformations (mystery, romance, horror, coming-of-age)
- **Formats**: Flash fiction, short story, epic, serialized

The rewrite maintains all existing components but **replaces the `/write-story` command implementation** with multi-agent orchestration. The `story-engine-reference` skill remains the passive reference library—agents load theory modules as needed per invocation.

### High-Level Components

```
┌─────────────────────────────────────────────────────────────────┐
│                    /write-story Command                          │
│  (Orchestrator - coordinates workflow, delegates to agents)      │
└───────────────┬─────────────────────────────────────────────────┘
                │
                ├──> story-engine-reference skill (theory/worlds/lenses)
                │
                ├──> .story-state/[Story-Title]/ (persistent state)
                │    ├── PLAN.md (master plan)
                │    ├── characters/ (persona files)
                │    ├── world-state/ (mechanics, locations, timeline)
                │    ├── plot-threads/ (active/resolved threads)
                │    ├── chapters/ (generated prose)
                │    └── metadata.json (progress tracking)
                │
                └──> Specialized Agents (via Task tool)
                     ├── concept-developer (plot/theme planning)
                     ├── character-builder (persona creation)
                     ├── prose-writer (chapter generation)
                     ├── quality-checker (rubric validation)
                     └── continuity-validator (cross-chapter consistency)
```

### Component Responsibilities

**Orchestrator (main `/write-story` command)**:
- Parses user input (natural language, file references)
- Detects format (Epic/Serialized for 30+ chapters)
- Creates `.story-state/` directory structure
- Spawns agents with appropriate context
- Monitors progress, handles errors
- Does NOT perform creative work itself (REQ-F-11)

**Specialized Agents**:
- Load theory modules contextually per task
- Read story bible files for context
- Perform creative/analytical work
- Write output to `.story-state/` files
- Do NOT maintain state in context window

**Story Bible (`.story-state/` files)**:
- Persists all narrative state across sessions
- Markdown files with YAML frontmatter
- Accessible to user for inspection/editing
- Single source of truth for resumption

## Technical Decisions

### TD-1: Multi-Agent Architecture via Task Tool

**Choice**: Use Claude Code's Task tool to spawn specialized sub-agents, each with distinct responsibilities and separate context windows.

**Requirements**: REQ-F-8 (spawn specialized agents), REQ-F-9 (spawn same agent type multiple times), REQ-F-10 (pass context via files), REQ-F-11 (orchestrator delegates creative work), REQ-NF-2 (separation of concerns)

**Rationale**:
- **Context isolation**: Each agent invocation starts fresh, preventing the 30-chapter context overflow problem
- **Specialized focus**: Agents load only relevant theory (concept-developer loads narrative-structure, prose-writer loads prose-craft + dialogue-voice), avoiding cognitive overload
- **Reusability**: Character-builder agent can be invoked 5 times for 5 characters, each time with clean context
- **Existing infrastructure**: Task tool already supports agent delegation with tool access controls and model selection
- **Alternative considered**: Single-context with "checkpoint saves"—rejected because Claude context limits still apply (can't hold 30 chapters of prose plus theory in one workflow)

### TD-2: File-Based State Management in `.story-state/`

**Choice**: Store all narrative state in `.story-state/[Story-Title]/` directory using markdown files with YAML frontmatter.

**Requirements**: REQ-F-10 (context via files not context window), REQ-F-12 (directory structure), REQ-F-13 through REQ-F-20 (story bible components), REQ-NF-1 (structured markdown), REQ-NF-4 (incremental saves)

**Rationale**:
- **Session persistence**: User can stop after chapter 15, resume days later—story bible provides all context (REQ-F-35 to REQ-F-38)
- **Human-readable**: Markdown files allow user inspection and manual editing (REQ-F-20)
- **Agent context loading**: Each agent reads only necessary files (character-builder reads `characters/*.md`, prose-writer reads last 3 chapters + character files)
- **Incremental writes**: Each chapter saves immediately after generation, preventing data loss (REQ-NF-4, REQ-F-47)
- **Alternative considered**: JSON or database storage—rejected because markdown is more human-editable and aligns with existing Story Engine markdown-first philosophy

### TD-3: Sequential Chapter Generation with Periodic Checkpoints

**Choice**: Generate chapters in story order, run quality check after each chapter, run continuity validation every 3 chapters.

**Requirements**: REQ-F-21 (sequential generation), REQ-F-22 (quality check per chapter), REQ-F-26 (continuity every 3 chapters), REQ-F-27 (detect inconsistencies), REQ-F-28 (resolve errors before proceeding)

**Rationale**:
- **Narrative coherence**: Sequential generation ensures each chapter builds on previous events
- **Early error detection**: Per-chapter quality checks catch issues before they propagate (cheaper to fix chapter 5 prose immediately than in final read-through)
- **Continuity checkpoints**: Every 3 chapters balances thoroughness (catches drift) vs. overhead (not validating after every single chapter)
- **Error resolution gate**: Continuity errors must be fixed before generating new chapters to prevent cascading inconsistencies (REQ-F-28)
- **Alternative considered**: Parallel chapter generation—rejected because narrative events have causal dependencies (chapter 8 character decision depends on chapter 5 revelation)

### TD-4: Agent Type Definitions Using Claude Code Agent Markdown Format

**Choice**: Define each agent type as a markdown file in `story-engine-wyrd/agents/` directory with frontmatter specifying tools, model, description.

**Requirements**: REQ-F-8 (specialized agents), REQ-NF-2 (single-purpose agents)

**Rationale**:
- **Plugin ecosystem pattern**: Follows existing pattern from `music-engine-rowan/agents/cover-art-generator.md`
- **Tool access control**: Frontmatter `tools:` field limits agent capabilities (prose-writer gets Write/Read, continuity-validator gets Read/Grep)
- **Model selection**: Can use haiku for quality checks (simple rubric validation) and sonnet for prose writing (creative depth)
- **Reusability**: Agents are project artifacts, not embedded in command logic
- **Alternative considered**: Inline agent definitions in command file—rejected because separation into files improves maintainability and allows agents to be tested independently

### TD-5: Plan-First Workflow with Single Approval Gate

**Choice**: Generate complete story plan (character arcs, plot beats, chapter summaries) and require user approval before any chapter generation begins.

**Requirements**: REQ-F-31 (approval for initial plan only), REQ-F-32 (auto-generate chapters after approval), REQ-F-4 (detect format and confirm), REQ-F-5 (fill gaps in plan), REQ-F-6 (question inconsistencies)

**Rationale**:
- **Reduced approval fatigue**: Single approval prevents 30+ per-chapter approvals (user friction)
- **Informed consent**: User sees full narrative arc before committing to 30-chapter generation
- **Gap filling**: Concept-developer agent can complete sparse plans (user provides "cyberpunk anti-heroine saves society", agent fills in supporting cast, world mechanics, act structure)
- **Maintains user control**: Approval gate preserves user agency (can request changes before generation starts)
- **Alternative considered**: Per-chapter approval like current system—rejected because spec explicitly prohibits this (REQ-F-32, constraint "Do NOT require per-chapter approval")

### TD-6: Resume via Plan File Reference

**Choice**: Resume command requires explicit plan file path: `/write-story continue .story-state/[Story]/PLAN.md`

**Requirements**: REQ-F-36 (explicit plan file reference), REQ-F-37 (read story bible on resume), REQ-F-38 (identify last completed chapter)

**Rationale**:
- **Explicit context**: Plan file reference makes resume intent clear (avoids accidental wrong-story resumption)
- **User control**: User can edit plan file between sessions, system uses edited version
- **Directory discovery**: Orchestrator reads plan file → extracts story title from frontmatter → locates `.story-state/[Title]/` directory
- **Checkpoint detection**: Reads `metadata.json` or counts chapter files to identify last completed chapter
- **Alternative considered**: Auto-detect incomplete stories—rejected because ambiguous when multiple stories are in progress

### TD-7: Quality Rubrics as Markdown Files in Story Bible

**Choice**: Store quality rubrics (world consistency, character voice, prose clarity, dialogue authenticity, plot logic, thematic alignment) as markdown checklist in `.story-state/[Story]/quality-rubrics.md`.

**Requirements**: REQ-F-23 (rubric validation), REQ-NF-1 (structured markdown)

**Rationale**:
- **Transparency**: User can inspect what rubrics are being used
- **Customization**: User can edit rubrics for their specific story needs
- **Agent context**: Quality-checker agent reads rubric file, validates chapter against each criterion
- **Consistency**: Same rubrics applied to all chapters in the story
- **Alternative considered**: Hardcoded rubrics in agent definition—rejected because different genres/worlds may need different criteria (horror story needs dread/suspense checks, romance needs relationship dynamic checks)

### TD-8: Continuity Validator Pattern Matching Against Story Bible

**Choice**: Continuity-validator agent uses Grep tool to search previous chapters for contradictions, cross-references character files and world-state files.

**Requirements**: REQ-F-27 (detect character inconsistencies, plot holes, world rule violations, timeline contradictions), REQ-F-28 (resolve before proceeding)

**Rationale**:
- **Automated detection**: Grep for character names + trait keywords (e.g., "Protagonist + brown eyes" vs "Protagonist + blue eyes")
- **File-based truth**: Character files define canonical traits, world-state files define canonical rules
- **Contradiction reporting**: Agent outputs detected conflicts with chapter:line references
- **Resolution workflow**: REQ-F-28 requires resolution, REQ-F-51 specifies user choice when auto-resolution impossible
- **Alternative considered**: LLM memory of previous chapters—rejected because 30-chapter context exceeds window, file-based search is more reliable

### TD-9: Final Read-Through Agent with Inter-Chapter Note Passing

**Choice**: Final read-through agent processes chapters sequentially, writes notes to `.story-state/[Story]/final-review-notes.md` after each chapter, reads notes before processing next chapter.

**Requirements**: REQ-F-29 (final review), REQ-F-30 (carry notes despite context limits)

**Rationale**:
- **Holistic view**: Notes accumulate insights across all chapters (e.g., "Ch. 5: Protagonist shows vulnerability with mentor figure, Ch. 12: Expect same vulnerability when mentor betrays")
- **Context limit workaround**: Agent can't hold 30 chapters in context, but can hold notes summarizing key elements
- **Incremental review**: Agent reads chapters 1-3, writes notes, then reads chapters 4-6 + previous notes, writes updated notes, etc.
- **Alternative considered**: Single-pass review loading all chapters—rejected because violates context limits for 30+ chapter novels

### TD-10: Chapter Length Cap with Override

**Choice**: Prose-writer agent targets chapter length based on format, flags for user review if chapter exceeds 10,000 words, allows user override.

**Requirements**: REQ-F-54 (cap at 10,000 words, allow override)

**Rationale**:
- **Pacing control**: 10k word chapters indicate potential pacing issues (too much per chapter)
- **User judgment**: Override allows intentional long chapters (climax chapters, finale)
- **Performance consideration**: 10k word chapters stress context limits in subsequent chapters
- **Alternative considered**: Hard limit—rejected because spec explicitly says "allows override"

## Data Model

### Story Bible Schema

All files use markdown with YAML frontmatter. Directory structure:

```
.story-state/
└── [Story-Title]/
    ├── PLAN.md                          # Master plan
    ├── metadata.json                    # Progress tracking
    ├── quality-rubrics.md               # Validation criteria
    ├── characters/
    │   ├── protagonist-[name].md
    │   ├── antagonist-[name].md
    │   └── supporting-[name].md
    ├── world-state/
    │   ├── mechanics.md                 # Established world rules
    │   ├── locations.md                 # Places visited
    │   └── timeline.md                  # Chronology
    ├── plot-threads/
    │   ├── thread-[name].md             # Individual plot threads
    │   └── thread-status.md             # Active/resolved tracking
    ├── chapters/
    │   ├── chapter-01.md
    │   ├── chapter-02.md
    │   └── ...
    └── final-review-notes.md            # Final read-through notes
```

**Alternative structure for part-based stories**:
```
chapters/
├── part-1/
│   ├── chapter-01.md
│   ├── chapter-02.md
│   └── ...
├── part-2/
│   └── ...
```

### PLAN.md Schema

```yaml
---
title: "Story Title"
world: "Telvaren"
lens: "Mystery" # or None
format: "Epic"
created: "2025-11-16"
total_chapters: 30
part_structure: "3-act" # optional
version: "1.0.0"
---

# [Story Title] - Master Plan

## Story Concept
[Comprehensive outline from concept-developer agent]

## Chapter Summaries
### Chapter 1: [Chapter Title]
- **Purpose**: [Role in narrative arc]
- **Events**: [Key plot beats]
- **Character Arcs**: [Development moments]
- **Word Count Target**: [e.g., 3000-4000]

[Repeat for all chapters]
```

### Character File Schema

```yaml
---
name: "Character Name"
role: "protagonist" | "antagonist" | "supporting"
created: "2025-11-16"
last_updated: "2025-11-16"
---

# Character Profile: [Name]

## Core Traits
- **External Desire**: [Plot-level goal]
- **Internal Need**: [Character growth]
- **Fear**: [What creates hesitation]
- **Distinctive Voice**: [Speech patterns, mannerisms]

## Physical Description
[Appearance details for consistency]

## Character Arc
- **Start**: [Initial state]
- **Pressure**: [Forces that drive change]
- **Choice**: [Key decision point]
- **End**: [Transformation]

## Relationships
- **[Character Name]**: [Nature of relationship]

## Scenes Featuring This Character
- Chapter 1: [Role in scene]
- Chapter 5: [Role in scene]
```

### metadata.json Schema

```json
{
  "story_title": "Cyberpunk Rebellion",
  "format": "Epic",
  "total_chapters": 30,
  "completed_chapters": 15,
  "current_status": "in_progress",
  "last_session": "2025-11-16",
  "continuity_checkpoints": [3, 6, 9, 12, 15],
  "quality_issues_found": 2,
  "quality_issues_resolved": 2
}
```

### Quality Rubrics Schema

```markdown
# Quality Rubrics for [Story Title]

## World Consistency
- [ ] No violations of established world mechanics
- [ ] Technology/magic use follows defined rules
- [ ] Geography and locations match previous descriptions

## Character Voice
- [ ] Speech patterns consistent with character profile
- [ ] Decisions align with established motivations
- [ ] Character reactions fit personality

## Prose Clarity
- [ ] No unclear antecedents or ambiguous references
- [ ] Scene transitions are clear
- [ ] Action sequences are followable

## Dialogue Authenticity
- [ ] Characters sound distinct from each other
- [ ] Dialogue serves plot or character development
- [ ] Subtext present in important conversations

## Plot Logic
- [ ] Events follow causally from previous chapters
- [ ] No unresolved contradictions
- [ ] Stakes escalate appropriately

## Thematic Alignment
- [ ] Chapter serves story's central themes
- [ ] Motifs are reinforced
- [ ] Tone matches established atmosphere
```

## Integration Points

### story-engine-reference Skill
- **Integration Type**: Skill invocation via Skill tool
- **Purpose**: Agents load theory modules contextually
- **Data Flow**:
  - Concept-developer → reads `theory-narrative-structure.md`, `worlds/world-[name].md`, `lenses/lens-[name].md` (if applicable)
  - Character-builder → reads `theory-character-development.md`
  - Prose-writer → reads `theory-prose-craft.md`, `theory-dialogue-and-voice.md`
- **Dependency**: Agents must invoke skill before accessing theory files

### Claude Code Task Tool
- **Integration Type**: Agent spawning via Task tool
- **Purpose**: Orchestrator delegates work to specialized agents
- **Data Flow**:
  - Orchestrator calls Task tool with `subagent_type: "story-engine-wyrd:concept-developer"`, `prompt: "Generate story concept for 30-chapter cyberpunk novel with anti-heroine protagonist..."`
  - Agent executes, writes output to `.story-state/[Story]/PLAN.md`, returns completion status
  - Orchestrator reads PLAN.md, proceeds to next workflow step
- **Dependency**: Agents must be defined in `story-engine-wyrd/agents/` directory

### File System (`.story-state/` persistence)
- **Integration Type**: Direct file I/O via Write, Read, Glob tools
- **Purpose**: State persistence across sessions
- **Data Flow**:
  - Orchestrator writes `.story-state/[Story]/metadata.json` after each chapter
  - Agents write output files (PLAN.md, characters/*.md, chapters/*.md)
  - Resume operation reads metadata.json → identifies last completed chapter → continues
- **Dependency**: File writes must succeed or error handling triggers (REQ-F-47)

### User Input Parsing
- **Integration Type**: Orchestrator logic analyzing command arguments
- **Purpose**: Detect input format (natural language vs file reference) and story format (Epic/Serialized)
- **Data Flow**:
  - User: `/write-story A 30+ chapter novel about...` → orchestrator detects natural language + "30+ chapter" signal → sets format=Epic
  - User: `/write-story cyberpunk-notes.md` → orchestrator reads file, parses structure
  - User: `/write-story continue .story-state/Story/PLAN.md` → orchestrator detects resume operation
- **Dependency**: Orchestrator must handle all three input patterns (REQ-F-1, REQ-F-2, REQ-F-3, REQ-F-7)

## Error Handling, Performance, Security

### Error Strategy

**Agent Spawning Failures** (REQ-F-45):
- Catch Task tool errors
- Retry once with same parameters
- If second failure, report to user with diagnostic info (which agent, what task, error message)
- Allow user to retry manually or abort

**File I/O Failures** (REQ-F-47, REQ-F-53):
- Wrap Write operations in error handling
- On failure, preserve in-memory state, report specific file path and error
- For chapter writes, mark chapter as incomplete in metadata.json
- On resume, detect incomplete chapters, retry write before continuing

**Corrupted Story Bible Files** (REQ-F-46):
- Validate YAML frontmatter on read
- If malformed, report file path and line number
- Offer to reinitialize from last valid checkpoint (previous chapter's state)
- Continue with valid portions (skip corrupted character file, use others)

**Empty Chapter Generation** (REQ-F-50):
- Detect if prose-writer returns empty or <100 word output
- Log error with chapter number and parameters
- Retry once with same prompt
- If still empty, escalate to user (provide agent logs for debugging)

**Continuity Contradictions** (REQ-F-51):
- When auto-resolution impossible (e.g., character died in ch. 5 but appears in ch. 8), present options:
  - Revise ch. 8 (regenerate with constraint "character is dead")
  - Revise ch. 5 (regenerate with constraint "character survives")
  - Mark as intentional (user confirms plot twist, update character file to reflect resurrection)

**Plan File Conflicts** (REQ-F-52):
- On resume, hash `.story-state/[Story]/PLAN.md` vs user-provided plan file
- If different, ask: "Use story bible plan (generated on [date]) or your edited plan (modified [date])?"
- User choice becomes source of truth, overwrite other file

**Invalid User Edits** (REQ-F-48):
- On resume, validate all story bible YAML frontmatter
- Report formatting errors with file path and line numbers
- Continue with valid portions (e.g., skip malformed character file, use others)
- Do NOT reject entire resume operation

### Performance Targets

**Chapter Generation Time**:
- Acceptable: 3-5 minutes per chapter (prose-writer agent + quality-checker agent)
- Quality checkpoints add ~30 seconds per chapter
- Continuity checkpoints add ~2 minutes per 3-chapter batch

**Session Resumption**:
- Target: <30 seconds to resume from `.story-state/` and generate next chapter
- Optimization: Read only last 3 chapters + character files for context (not all 30 chapters)

**Continuity Validation**:
- Use Grep tool for pattern matching (fast text search)
- Parallelize where possible (check characters, world rules, timeline concurrently)
- Target: <2 minutes for 3-chapter validation

**Story Bible Size** (REQ-F-55):
- Monitor character count (warn at 100), location count (warn at 200)
- Informational only, does not block generation
- Suggests user may want to consolidate minor characters

### Security Measures

**File Path Validation**:
- Sanitize story titles for directory names (remove special chars, limit length)
- Prevent directory traversal (reject plan file paths with `..`)

**User Edit Trust**:
- Allow user to edit story bible files
- Validate on load but trust user intent (if user sets character eye color to "blue" after system generated "brown", use "blue")

**No External Dependencies**:
- All state in local `.story-state/` directory
- No API calls beyond Claude Code plugin ecosystem
- No network I/O

## Testing Strategy

**Note on Testing Prompt-Based Systems**: Commands, skills, and agents are markdown prompt files, not executable code. Traditional unit testing frameworks (Jest, pytest) do not apply. Testing instead consists of validation scripts, manual test scenarios, and example artifacts.

### Validation Scripts

**Story Bible Schema Validation**:
- Script to validate YAML frontmatter in PLAN.md, character files, metadata.json
- Check required fields (title, world, format, total_chapters, etc.)
- Validate data types (total_chapters is number, created is date string)
- Report malformed files with specific errors (missing field, invalid YAML)

**Directory Structure Verification**:
- Script to verify `.story-state/[Title]/` has expected subdirectories
- Check for: characters/, world-state/, plot-threads/, chapters/
- Validate file naming conventions (chapter-01.md, protagonist-[name].md)

**File Content Checks**:
- Verify chapter files are non-empty (>100 words)
- Check metadata.json updates after each chapter
- Validate continuity-validator output format (contradiction reports with chapter:line references)

### Example Artifacts (Golden Test Cases)

**Reference Story Bibles**:
- Maintain example `.story-state/` directory for 10-chapter mystery novel
- Maintain example for 30-chapter epic (partial, first 10 chapters)
- Include intentional edge cases: character death, timeline jump, world rule exception
- Manually verify new orchestrator changes work correctly with these examples

**Expected Outputs**:
- Sample PLAN.md from concept-developer (verify schema matches)
- Sample character files from character-builder (verify required fields)
- Sample chapter with quality-checker annotations (verify rubric format)
- Sample continuity-validator report (verify contradiction detection format)

### Manual Test Scenarios

These scenarios verify end-to-end workflows by manually invoking commands and inspecting outputs. Execute these after making changes to orchestrator logic or agent definitions.

**Scenario 1: End-to-End Story Generation (Short Novel)**
1. Invoke `/write-story A 10-chapter mystery novel in Telvaren`
2. Verify concept-developer creates PLAN.md with correct schema (check frontmatter, chapter summaries)
3. Approve plan
4. Verify character-builder spawned for protagonist, antagonist (check `characters/` directory)
5. Verify prose-writer generates chapter 1 (check file exists, >100 words)
6. Verify quality-checker runs (look for quality validation messages)
7. Verify chapter 1 saved to `.story-state/Mystery-Novel/chapters/chapter-01.md`
8. Verify continuity-validator runs after chapter 3 (check for continuity report)
9. Verify all 10 chapters generated (count files in `chapters/`)
10. Verify final read-through agent processes all chapters (check `final-review-notes.md`)
11. Verify metadata.json shows `completed_chapters: 10`, `current_status: "complete"`

**Scenario 2: Resume After Interruption**
1. Generate 5 chapters of 10-chapter novel
2. Exit session (simulate interruption)
3. Start new session, invoke `/write-story continue .story-state/Mystery-Novel/PLAN.md`
4. Verify orchestrator reads metadata.json correctly
5. Verify orchestrator identifies chapter 5 as last completed (check logs/output)
6. Verify chapter 6 generation begins immediately
7. Verify all story bible files loaded (characters, world-state, plot-threads)
8. Verify chapters 6-10 generate successfully
9. Verify metadata.json updates correctly after each chapter

**Scenario 3: Continuity Error Detection and Resolution**
1. Generate chapters 1-5 with character trait "brown eyes" established in ch. 3
2. Manually edit chapter 6 draft to reference "blue eyes"
3. Trigger continuity checkpoint (generate chapter 6 to trigger validation)
4. Verify continuity-validator detects inconsistency (check for error report)
5. Verify user presented with resolution options (revise ch. 6, revise ch. 3, mark intentional)
6. Choose option, verify resolution applied correctly
7. Verify corrected version saved to story bible

**Scenario 4: Gap Filling with Sparse Input**
1. Provide minimal plan: "30-chapter novel, protagonist: Aria, conflict: save society"
2. Verify concept-developer fills gaps (inspect generated PLAN.md)
3. Check for: supporting cast characters, antagonist, act structure, world mechanics
4. Verify all 30 chapter summaries present with purpose/events/arcs
5. Verify character files created for all major characters

**Scenario 5: Long Chapter Warning**
1. Modify prose-writer prompt to generate verbose output (or manually edit chapter to >10k words)
2. Verify orchestrator flags chapter for review
3. Verify user presented with options (accept, revise, regenerate)
4. Test both override (keep long chapter) and revision (regenerate shorter)

**Scenario 6: Corrupted Story Bible Recovery**
1. Generate 3 chapters successfully
2. Manually corrupt `characters/protagonist-aria.md` (invalid YAML frontmatter)
3. Generate chapter 4
4. Verify orchestrator detects corruption, reports file path and error
5. Verify orchestrator continues with valid files (uses other characters, skips corrupted one)
6. Verify chapter 4 still generates (degraded but functional)

### Performance Measurement

These are manual timing measurements to verify system meets performance targets. Record times during manual test scenarios.

**Long Novel Generation (30 Chapters)**:
- Generate complete 30-chapter novel
- Record total elapsed time (target: <3 hours)
- Record per-chapter time for chapters 1, 10, 20, 30 (target: 3-5 min average)
- Verify no context overflow errors throughout generation
- Note: Time may vary based on model load, network conditions

**Continuity Validation at Scale**:
- Run continuity-validator on 30-chapter novel
- Measure time for each 3-chapter checkpoint (target: <2 min per batch)
- Verify all contradiction types detected: character inconsistencies, world rule violations, timeline errors, plot holes
- Record false positive rate (contradictions flagged but not actually errors)

**Resume Performance**:
- Generate 15 chapters, exit, resume
- Measure time from `/write-story continue` invocation to first line of chapter 16 appearing (target: <30 sec)
- Verify context loading: orchestrator mentions reading last 3 chapters, character files, plot threads
- Verify no re-processing of already-completed chapters

## Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| **Agent context drift**: Prose-writer generates chapter 25 that contradicts chapter 2 details | Medium | High | Continuity-validator runs every 3 chapters with Grep-based contradiction detection; final read-through agent reviews all chapters; story bible files provide canonical truth |
| **User edits story bible mid-session**, introduces inconsistencies orchestrator doesn't expect | Medium | Medium | Validate YAML on load (REQ-F-48); trust user intent but report formatting errors; continuity-validator will catch semantic contradictions on next checkpoint |
| **Story bible size grows too large** (100+ characters, 200+ locations), context loading becomes expensive | Low | Medium | REQ-F-55 monitors and warns; orchestrator loads only relevant files per agent (prose-writer loads last 3 chapters + main characters, not all 100); user can consolidate minor characters |
| **Filesystem write failures** mid-novel (disk full, permissions) | Low | High | REQ-F-47 preserves in-memory state on write failure; metadata.json tracks incomplete chapters; resume operation retries writes; user alerted with specific file path and error |
| **Agent spawning fails repeatedly** (Task tool unavailable, Claude Code infrastructure issue) | Low | High | REQ-F-45 retries once, then reports diagnostic info; user can retry manually or abort; partial progress preserved in `.story-state/` |
| **Generated chapters exceed 10k words**, stress subsequent chapter context limits | Medium | Medium | REQ-F-54 flags long chapters for user review; user can override (intentional) or request prose-writer revision; orchestrator loads only last 3 chapters for context (not all prior chapters) |
| **User provides contradictory plan** (ch. 5 summary: "character escapes", ch. 6 summary: "character still imprisoned") | Medium | Low | REQ-F-6 requires orchestrator to question inconsistencies before proceeding; user clarifies or confirms intentional twist; continuity-validator will catch if contradiction persists in generated prose |

## Dependencies

### Technical Dependencies

**Existing Infrastructure**:
- Claude Code plugin system (commands, skills, agents)
- Task tool for agent spawning
- Skill tool for `story-engine-reference` loading
- File I/O tools (Write, Read, Glob, Grep)

**New Components to Create**:
- 5 agent definitions in `story-engine-wyrd/agents/`:
  - `concept-developer.md`
  - `character-builder.md`
  - `prose-writer.md`
  - `quality-checker.md`
  - `continuity-validator.md`
- Updated `/write-story` command logic (orchestrator implementation)
- Story bible schema documentation (for user reference)

**No External Libraries**:
- Pure markdown/YAML file manipulation
- No npm packages, Python libraries, or external APIs

### Team Dependencies

**User Approval Required**:
- Story plan approval before chapter generation (REQ-F-31)
- Continuity error resolution when auto-fix impossible (REQ-F-51)

**No Cross-Team Coordination**:
- Self-contained within Story Engine Wyrd plugin
- No dependencies on other plugins or external systems

## Implementation Phases

### Phase 1: Foundation (Story Bible + Orchestrator Skeleton)
- Create `.story-state/` directory structure
- Define story bible schemas (PLAN.md, character files, metadata.json)
- Implement orchestrator input parsing (natural language, file references, resume detection)
- Implement directory creation and metadata initialization

### Phase 2: Agent Definitions
- Create `concept-developer.md` agent (generates PLAN.md from user input)
- Create `character-builder.md` agent (generates character files)
- Create `prose-writer.md` agent (generates chapter markdown)
- Create `quality-checker.md` agent (validates against rubrics)
- Create `continuity-validator.md` agent (detects contradictions)

### Phase 3: Orchestration Workflow
- Implement plan generation and approval workflow
- Implement sequential chapter generation loop
- Implement per-chapter quality checks
- Implement continuity checkpoints (every 3 chapters)
- Implement final read-through agent

### Phase 4: Session Resumption
- Implement resume command parsing
- Implement story bible reading on resume
- Implement last-completed-chapter detection
- Implement partial chapter completion handling

### Phase 5: Error Handling & Edge Cases
- Implement agent spawn failure retry logic
- Implement file I/O error handling
- Implement corrupted story bible validation
- Implement continuity error resolution workflow
- Implement plan file conflict resolution

### Phase 6: Compilation & Supporting Commands
- Implement compilation skill (stitch chapters into full novel)
- Implement `/review-story` command (on-demand continuity check)
- Add chapter length cap with override logic

## Open Questions

- [ ] **Part structure detection**: Should orchestrator auto-detect 3-act structure from chapter count (e.g., 30 chapters = 3 parts of 10) or require user specification in plan?
- [ ] **Continuity checkpoint interval**: Is 3 chapters the right balance, or should it be configurable per story (user sets in PLAN.md frontmatter)?
- [ ] **Prose-writer context window**: Loading last 3 chapters—is this sufficient for narrative continuity, or should it be dynamic based on plot thread complexity?
- [ ] **Quality rubric customization**: Should orchestrator offer rubric templates per genre (mystery rubrics vs romance rubrics), or always use generic rubrics?
- [ ] **Final read-through chunking**: Should final-review agent process chapters in batches of 3 (like continuity validator) or sequentially one-by-one?

---

**Next Phase**: Once this plan is approved, use `/spiral-grove:task-breakdown` to decompose into implementable tasks.
