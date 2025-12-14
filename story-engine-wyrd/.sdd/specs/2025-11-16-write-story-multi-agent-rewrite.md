---
version: 1.0.0
status: Approve
created: 2025-11-16
last_updated: 2025-11-16
authored_by:
  - Ronald Roy <gsdwig@gmail.com>
---

# Write-Story Multi-Agent Rewrite Specification

## Executive Summary

The `/write-story` command currently uses a single-context three-phase workflow that cannot scale to novel-length works (30+ chapters, 100+ pages). The "mentally release" theory context mechanism is conceptually fictional and doesn't match how Claude Code actually manages context. This specification defines a complete rewrite using a multi-agent architecture where an orchestrator agent spawns specialized sub-agents (concept developers, character builders, prose writers, quality checkers, continuity validators) to handle novel-length creative work across multiple sessions.

The system must support flexible input (natural language descriptions, plot outline files, novel plan documents), maintain persistent state via a story bible in `.story-state/`, enable session resumption after interruptions, organize output into chapter files with optional part grouping, and provide quality/continuity validation at chapter and multi-chapter intervals.

## User Story

As a writer using Story Engine Wyrd, I want to generate novel-length works (30+ chapters) by providing a concept or plan file, so that I can create complete, coherent, multi-session narratives without context overload or continuity errors.

## Stakeholders

- **Primary**: Writers creating novel-length fiction (30+ chapters, 10,000+ words)
- **Secondary**: Short-form writers who benefit from improved architecture, plugin maintainers, future contributors
- **Tertiary**: Plugin ecosystem users learning multi-agent patterns, documentation consumers studying Story Engine architecture

## Success Criteria

1. **Novel-length generation**: System generates 30+ chapter novels where continuity validation detects fewer than 5% of chapters requiring correction for consistency errors (character traits, world rules, timeline)
2. **Session persistence**: Writers resume interrupted sessions from `.story-state/` files and generate next chapter without requiring manual context restoration
3. **Quality maintenance**: Automated quality checks flag issues in defined categories (world consistency, character voice, prose clarity, dialogue authenticity, plot logic, thematic alignment) with measurable rubrics per category, and continuity validation every 3 chapters detects cross-chapter contradictions
4. **Input flexibility**: System generates novel-quality output from all three input formats (natural language prompt, plot file, plan document) with gap-filling when input is sparse
5. **Output organization**: Chapter files organized in `.story-state/[Title]/` with part grouping when applicable, and compilation skill produces readable full novel with TOC

## Functional Requirements

### Input Processing

- **REQ-F-1**: System accepts natural language story prompts (e.g., "A 30+ chapter novel about a cyberpunk world with an anti-heroine who saves society")
- **REQ-F-2**: System accepts plot outline file references (e.g., "A 30+ chapter novel based on this cyberpunk-notes.md plot")
- **REQ-F-3**: System accepts novel plan file paths (e.g., "/path/to/cyberpunk-novel-plan.md")
- **REQ-F-4**: System detects story format from input signals ("30+ chapter" → Epic/Serialized) and asks user to confirm detected format
- **REQ-F-5**: When provided plan files with gaps (missing character motivations, incomplete plot beats, unspecified world details), system generates missing information following established world/genre conventions rather than rejecting input
- **REQ-F-6**: When provided plan files with inconsistencies, system questions user before proceeding
- **REQ-F-7**: System supports resume operations via plan file reference (e.g., `/write-story continue .story-state/Cyberpunk-Rebellion/PLAN.md`)

### Multi-Agent Orchestration

- **REQ-F-8**: Orchestrator agent spawns specialized sub-agents as needed (concept developer, character builder, prose writer, quality checker, continuity validator)
- **REQ-F-9**: Orchestrator can spawn same agent type multiple times (e.g., character-builder invoked for protagonist, then antagonist, then supporting cast)
- **REQ-F-10**: Agents pass context via file artifacts in `.story-state/` directory rather than context window
- **REQ-F-11**: Main orchestrator delegates all prose generation, character development, plot creation, and narrative design to specialized agents (verifiable via agent invocation logs showing creative tasks assigned to sub-agents)

### Story Bible & State Management

- **REQ-F-12**: System creates `.story-state/[Story-Title]/` directory structure for each story project
- **REQ-F-13**: Story bible tracks character profiles (names, traits, arcs, relationships)
- **REQ-F-14**: Story bible tracks world mechanics usage (established rules, locations, magic/tech systems)
- **REQ-F-15**: Story bible tracks timeline and chronology of events
- **REQ-F-16**: Story bible tracks plot threads with resolution status (active, resolved, abandoned)
- **REQ-F-17**: Story bible tracks thematic elements and motifs
- **REQ-F-18**: Story bible includes master plan file (PLAN.md or OUTLINE.md) with approved narrative structure
- **REQ-F-19**: All story bible files use markdown format with frontmatter metadata
- **REQ-F-20**: Story bible is accessible to user for manual inspection or editing

### Chapter Generation

- **REQ-F-21**: System generates chapters sequentially in story order
- **REQ-F-22**: Each chapter undergoes quality check by specialized agent before being marked complete
- **REQ-F-23**: Quality checker validates against defined rubrics: (1) world consistency - no violations of established rules/mechanics, (2) character voice - speech patterns and decisions match established personality, (3) prose clarity - no unclear antecedents or confusing sentences, (4) dialogue authenticity - characters sound distinct and natural, (5) plot logic - events follow causally from prior chapters, (6) thematic alignment - chapter serves story's central themes
- **REQ-F-24**: Partially written chapters are completed on resume, even if requiring complete rewrite
- **REQ-F-25**: Chapter files saved as `.story-state/[Story-Title]/chapters/chapter-N.md` or `.story-state/[Story-Title]/part-N/chapter-M.md` if story uses part structure

### Continuity Validation

- **REQ-F-26**: System runs continuity checkpoint agent every 3 chapters (configurable interval)
- **REQ-F-27**: Continuity validator checks for character inconsistencies, plot holes, world rule violations, timeline contradictions
- **REQ-F-28**: Continuity errors flagged by validator must be resolved (via automatic correction to affected chapters or user confirmation of intended deviation) before proceeding to next chapter batch
- **REQ-F-29**: Final read-through agent reviews complete novel after all chapters finished
- **REQ-F-30**: Final read-through agent carries notes between chapters to maintain holistic view despite context limits

### User Interaction & Approval

- **REQ-F-31**: System requires user approval only for initial story plan/outline before chapter generation begins
- **REQ-F-32**: Once plan approved, system auto-generates all chapters without per-chapter approval (continuity error resolution may require user input per REQ-F-28, but this is exception handling, not routine approval)
- **REQ-F-33**: System allows user to flag continuity issues missed by automated checkpoints
- **REQ-F-34**: When user flags issues, system addresses them following same correction mechanism as automated checkpoint findings

### Session Resumption

- **REQ-F-35**: System detects existing `.story-state/` directories and offers to resume incomplete stories
- **REQ-F-36**: Resume command explicitly references plan file: `/write-story continue .story-state/[Story]/PLAN.md`
- **REQ-F-37**: On resume, system reads story bible to understand current state
- **REQ-F-38**: On resume, system identifies last completed chapter and continues from next chapter

### Output Compilation

- **REQ-F-39**: System provides compilation skill/tool to stitch chapter files into single full novel document
- **REQ-F-40**: Compiled output includes title page, table of contents, all chapters in order, and story metadata
- **REQ-F-41**: Compilation preserves chapter breaks and formatting
- **REQ-F-42**: Compiled novel saved as `.story-state/[Story-Title]/[Story-Title]-FULL.md`

### Supporting Commands

- **REQ-F-43**: `/review-story` command spawns continuity checkpoint agent on demand for manual validation
- **REQ-F-44**: `/review-story` accepts story directory path as parameter

### Error Handling & Edge Cases

- **REQ-F-45**: When agent spawning fails, system retries once, then reports error to user with diagnostic information
- **REQ-F-46**: When `.story-state/` files are corrupted or malformed, system reports specific file and error, offers to reinitialize from last valid checkpoint
- **REQ-F-47**: When filesystem write operations fail, system reports error and preserves in-memory state for user recovery
- **REQ-F-48**: When user edits story bible with invalid format, system validates on next load, reports formatting errors with line numbers, continues with valid portions
- **REQ-F-49**: When user requests resume but `.story-state/` directory is empty or missing, system reports error and offers to start new story
- **REQ-F-50**: When chapter generation produces empty output, system logs error, retries generation once with same parameters, then escalates to user
- **REQ-F-51**: When continuity check finds contradictions that cannot be auto-resolved (e.g., character died in ch. 5 but appears in ch. 8), system presents options to user (revise ch. 8, revise ch. 5, or mark as intentional)
- **REQ-F-52**: When resume operation finds conflicting plan files (user-edited plan vs. `.story-state/PLAN.md`), system asks user which to use as source of truth
- **REQ-F-53**: When chapter file write fails mid-novel, system preserves partial progress and marks chapter as incomplete for retry on next resume
- **REQ-F-54**: Individual chapter length capped at 10,000 words (flags for user review if exceeded, allows override)
- **REQ-F-55**: Story bible size monitored; warning issued if character count exceeds 100 or location count exceeds 200 (does not block, informational only)

## Non-Functional Requirements

- **REQ-NF-1** (Usability): Story bible files use markdown with defined frontmatter schema (name, type, created_date fields) and structured sections (no free-form text dumps)
- **REQ-NF-2** (Maintainability): Agent responsibilities are separated such that each agent has single purpose (concept agent only develops plot, character agent only builds personas, prose agent only writes narrative, quality agent only validates, continuity agent only checks consistency)
- **REQ-NF-3** (Consistency): All agent outputs follow consistent file naming conventions and frontmatter structure
- **REQ-NF-4** (Reliability): System saves progress incrementally (per chapter) to prevent data loss on interruptions
- **REQ-NF-5** (Flexibility): No hard limits on chapter count, word count, or novel scope—user judgment determines project scale
- **REQ-NF-6** (Transparency): Progress indicators show current chapter, total chapters, and validation status
- **REQ-NF-7** (Recoverability): Partial chapters can be rewritten/completed on resume without requiring user intervention
- **REQ-NF-8** (Context Efficiency): Command and agent files should target 300-500 lines; files exceeding 800 lines indicate architectural review is needed. Orchestration commands delegate workflow logic to agent definitions rather than containing procedural steps inline. Domain-specific instructions (theory, error handling patterns, validation rubrics) live in agent files, pattern files, or the reference skill—not in command files. Loading a command should consume minimal context, with agents loading relevant theory via the reference skill on demand.

## Explicit Constraints (DO NOT)

- Do NOT maintain state in context window—use `.story-state/` file artifacts exclusively
- Do NOT require per-chapter user approval after initial plan approval
- Do NOT validate or enforce plan file structure—adapt to whatever format user provides
- Do NOT impose hard limits on novel scope (chapter count, word count)—trust user judgment
- Do NOT block on performance/timeout concerns—let Claude Code handle execution as needed
- Do NOT use single-context workflow for novel-length work—always use multi-agent architecture
- Do NOT attempt "mental release" of theory context—agents load theory as needed per invocation

## Technical Context

### Existing Stack

- **Plugin Framework**: Existing Claude Code plugin system with commands, skills, and agent support
- **Story Engine Wyrd**: Existing plugin with commands (`/write-story`, `/plan-plot`, `/develop-character`), skills (`story-engine-reference`), theory modules (narrative structure, character development, prose craft, dialogue/voice), world definitions (Telvaren, Valdris, etc.), genre lenses (mystery, romance, horror, coming-of-age)
- **Current Write-Story**: Three-phase single-context workflow (concept → character → prose) with manual approval between phases

### Integration Points

- **Story-Engine-Reference Skill**: Load theory modules and world/lens files as in current system
- **Plan-Plot Command**: Can generate plot outline files that serve as input to `/write-story`
- **Agent Delegation**: System must support delegation to specialized agents with distinct responsibilities (concept, character, prose, quality, continuity)
- **Persistent Storage**: System must persist story state across sessions via file-based storage accessible to user

### Patterns to Respect

- **Theory Loading**: Continue current pattern—specialized agents load relevant theory modules during invocation (not all at once)
- **World/Lens Integration**: Maintain existing world definition and genre lens system
- **Quality Checkpoints**: Build on existing internal validation approach but extract to dedicated agents
- **Markdown Format**: All outputs use markdown with YAML frontmatter for metadata consistency

## Acceptance Tests

1. **Natural Language Input**: User runs `/write-story A 30+ chapter novel about a cyberpunk world with an anti-heroine who saves society`. System detects Epic/Serialized format, confirms with user, generates plan, gets approval, creates `.story-state/Cyberpunk-Antihero/` directory, generates 30 chapters with quality checks every chapter and continuity checks every 3 chapters, produces compilable full novel.

2. **Plan File Input**: User creates plot outline via `/plan-plot`, saves as `cyberpunk-notes.md`. User runs `/write-story cyberpunk-notes.md`. System reads plan, fills gaps if needed, generates story following plan structure.

3. **Resume After Interruption**: System generates 15 chapters of 30-chapter novel, then power outage occurs. User runs `/write-story continue .story-state/Cyberpunk-Antihero/PLAN.md`. System reads story bible, identifies chapter 15 as last complete, continues from chapter 16.

4. **Partial Chapter Completion**: System generates chapter 10, completes 60% of prose, then interrupts. On resume, system detects partial chapter 10, evaluates quality, rewrites completely to maintain coherence.

5. **Continuity Error Detection**: During chapter 9 generation, character eye color changes from brown (ch. 3) to blue (ch. 9). Continuity checkpoint at chapter 9 flags inconsistency. System corrects error before proceeding to chapter 10.

6. **Manual Review**: User completes 20 chapters, suspects timeline issue. User runs `/review-story .story-state/Cyberpunk-Antihero/`. Continuity agent reviews all chapters, identifies timeline contradiction in chapters 12-14, reports findings.

7. **Part-Based Organization**: User generates 40-chapter epic with 3-act structure. System organizes as `.story-state/Epic-Story/part-1/chapter-1.md` through `part-3/chapter-40.md` based on narrative structure.

8. **Compilation**: User completes 30-chapter novel. User invokes compilation skill. System generates `.story-state/Cyberpunk-Antihero/Cyberpunk-Antihero-FULL.md` with title page, table of contents, all 30 chapters in order, and metadata.

9. **Gap Filling**: User provides minimal plan file with only protagonist name and central conflict. System spawns concept developer to build full plot structure, character builder for supporting cast, generates quality novel despite sparse input.

10. **Multi-Agent Invocation**: During character development phase, system spawns character-builder agent 5 times (protagonist, antagonist, 3 supporting characters), each invocation adds to story bible, orchestrator coordinates without performing creative work itself.

## Open Questions

_None at this time—all requirements clarified during requirements gathering phase._

## Out of Scope

- **Automatic illustration generation**: Cover art or chapter illustrations not included (exists in music-engine-rowan but not needed here)
- **Collaborative multi-user editing**: Single user workflow only
- **Version control integration**: Git/version control for story bible not included (user can do manually)
- **Export to other formats**: Only markdown output (no EPUB, PDF, DOCX generation)
- **Modifications to `/plan-plot` or `/develop-character`**: Spec focuses solely on `/write-story` rewrite

---

**Next Phase**: Once approved, use `/spiral-grove:plan-generation` to create technical implementation plan including agent definitions, orchestration workflow, state management architecture, and file structure specifications.
