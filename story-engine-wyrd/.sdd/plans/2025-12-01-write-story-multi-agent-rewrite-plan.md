---
specification: [.sdd/specs/2025-11-16-write-story-multi-agent-rewrite.md](./../specs/2025-11-16-write-story-multi-agent-rewrite.md)
status: Draft
version: 1.0.0
created: 2025-12-01
last_updated: 2025-12-01
authored_by:
  - Ronald Roy <gsdwig@gmail.com>
---

# Write-Story Multi-Agent Rewrite - Technical Plan

## Overview

The current write-story.md command is 3,981 lines—a monolithic file that consumes significant context before doing any work. This violates the spec's multi-agent intent and the newly added REQ-NF-8 (Context Efficiency).

**Core Architectural Strategy:**
1. **Orchestrating command** (~400-600 lines): Parse input, detect format, manage workflow loop, spawn agents, track state
2. **Specialized agents** (~200-400 lines each): Own their creative domain, load theory on demand
3. **Reference skill**: Provides theory modules, worlds, lenses—loaded contextually by agents
4. **Shared patterns**: Error handling, file validation extracted to reusable references

The command orchestrates workflow and spawns agents; agents do creative work. State passes through `.story-state/` files, not context. Commands can spawn agents; agents cannot spawn agents.

## Architecture

### System Context

```
User → /write-story command (orchestrator)
              ↓
      Detect input type + format
              ↓
      Create .story-state/[Story]/
              ↓
      Spawn concept-developer → PLAN.md
              ↓
      User approves plan
              ↓
      Spawn character-builder (per character)
              ↓
      Chapter loop:
        ├── Spawn prose-writer → chapter-N.md
        ├── Spawn quality-checker → validation
        └── Every 3 chapters: Spawn continuity-validator
              ↓
      Spawn final-review (batched)
              ↓
      All state in .story-state/[Story]/
```

**One system for all formats**: Flash fiction (1 chapter), short story (2-5 chapters), epic (10+ chapters), serialized (30+ chapters). The command handles all—just with different chapter counts. Commands spawn agents; agents cannot spawn agents.

### Component Responsibilities

| Component | Lines Target | Responsibility |
|-----------|-------------|----------------|
| `write-story.md` (command) | 400-600 | Orchestrate workflow, spawn agents, manage chapter loop, handle user approvals, track state |
| `concept-developer.md` (agent) | 250-400 | Generate PLAN.md from input, fill gaps, question contradictions |
| `character-builder.md` (agent) | 200-300 | Generate character profiles from PLAN.md |
| `prose-writer.md` (agent) | 250-400 | Generate chapter prose, maintain voice consistency |
| `quality-checker.md` (agent) | 200-300 | Validate chapters against rubrics, report issues |
| `continuity-validator.md` (agent) | 250-400 | Cross-chapter consistency, detect contradictions |
| `final-review.md` (agent) | 200-300 | Batch review completed novel, carry notes between batches |
| `story-compiler` (skill) | 100-150 | Stitch chapters into full novel document |
| `story-engine-reference` (skill) | existing | Theory modules, worlds, lenses (load on demand) |

### File Flow

```
1. User invokes /write-story "cyberpunk short story" or "30-chapter novel..."

2. write-story.md command (orchestrator):
   - Detects input type and format
   - Creates: .story-state/[Story-Title]/
   - Spawns: concept-developer agent
   - Receives: PLAN.md created (with chapter count based on format)
   - Presents plan to user, gets approval
   - Spawns: character-builder agent (for each character)
   - Loop: spawn prose-writer → spawn quality-checker (per chapter)
   - Every N chapters: spawn continuity-validator (N=3 for novels, skip for flash)
   - On completion: spawn final-review agent
   - Updates: metadata.json after each step

3. Each agent:
   - Loads reference skill for relevant theory
   - Reads necessary .story-state/ files
   - Produces output file(s)
   - Returns status to command (orchestrator)
```

## Technical Decisions

### TD-1: Command as Orchestrator Pattern

**Choice**: write-story.md command contains orchestration logic (~400-600 lines), spawning specialized agents for creative work. The command IS the orchestrator.

**Requirements**: REQ-NF-8, REQ-F-8, REQ-F-11

**Rationale**: Commands can spawn agents; agents cannot spawn agents. The command must contain workflow orchestration (chapter loop, agent spawning, state tracking, user approvals). Creative work (concept development, prose generation, quality checking) is delegated to agents who load theory on demand.

The current 3,981-line command is still too large because it contains creative work inline. The target 400-600 lines contains only orchestration—no prose generation, no character development, no theory modules.

**Reference**: music-engine-rowan write-lyrics.md (323 lines) demonstrates the pattern—command orchestrates Phase 1 concept development directly, then spawns agents for Phase 2 execution.

### TD-2: Unified System for All Formats

**Choice**: A single command handles all story formats (flash fiction through serialized novels), adjusting behavior based on chapter count.

**Requirements**: REQ-F-8, REQ-F-21, REQ-F-22, REQ-F-26

**Rationale**: One system handles all formats—the only difference is chapter count. Flash fiction = 1 chapter, short story = 2-5 chapters, epic/serialized = 10-30+ chapters. The command adjusts behavior based on format (e.g., skip continuity validation for 1-chapter stories, skip final-review for flash fiction).

**Alternatives Considered**:
- Separate commands per format: Rejected—unnecessary duplication, formats differ only in scale
- Legacy inline workflow for short stories: Rejected—adds complexity, violates single-system principle
- Orchestrator agent spawning sub-agents: Rejected—agents cannot spawn agents in Claude Code

### TD-3: State Passing via .story-state/ Files

**Choice**: All agent communication happens through file artifacts in `.story-state/`, not context passing.

**Requirements**: REQ-F-10, REQ-F-12, REQ-NF-4

**Rationale**: File-based state enables session resumption (REQ-F-35-38), user inspection/editing (REQ-F-20), and keeps agent context clean. Each agent loads only the files it needs. The existing story-bible-schema.md defines all file formats.

### TD-4: Reference Skill for On-Demand Theory Loading

**Choice**: Agents invoke `story-engine-reference` skill and load only relevant theory modules for their task.

**Requirements**: REQ-NF-8, pattern from existing skill architecture

**Rationale**: Loading all theory upfront (narrative-structure + character-development + prose-craft + dialogue-voice = ~2000+ lines) wastes context. Agents load contextually:
- concept-developer: narrative-structure + world + lens
- character-builder: character-development + world
- prose-writer: prose-craft + dialogue-voice
- quality-checker: reads rubrics file, no theory needed
- continuity-validator: reads story bible files, no theory needed

### TD-5: Shared Error Handling Pattern Reference

**Choice**: Extract common error handling logic to a pattern document that agents reference, rather than duplicating inline.

**Requirements**: REQ-NF-8, REQ-F-45-53

**Rationale**: The current implementation duplicates ~50 lines of retry/escalation logic for each agent spawn. A shared pattern document (`utils/agent-error-pattern.md`) defines:
- Retry once on failure
- Diagnostic information format
- User choice presentation
- Recovery options

Agents reference this pattern: "For spawn failures, follow agent-error-pattern.md". This cuts ~300 lines of duplication.

### TD-6: Resume Workflow in Command

**Choice**: Resume logic lives in the write-story.md command alongside other orchestration.

**Requirements**: REQ-F-35, REQ-F-36, REQ-F-37, REQ-F-38

**Rationale**: Resume is part of orchestration—reading metadata.json, determining next chapter, handling partial chapters. The command detects `continue` keyword, reads .story-state/, and resumes the chapter loop from where it left off. No separate agent needed since the command IS the orchestrator.

### TD-7: Input Format Parsing and Detection

**Choice**: write-story.md detects three input types via pattern matching, then confirms format with user.

**Requirements**: REQ-F-1, REQ-F-2, REQ-F-3, REQ-F-4

**Detection Logic**:
1. **Resume**: Input starts with `continue` → extract plan path, spawn orchestrator in resume mode
2. **File reference**: Input contains valid `.md` path → read file, infer format from content
3. **Natural language**: Default → scan for format keywords ("30+ chapter", "novel", "epic", "flash", "short")

**Format Confirmation**: After detecting format signal, ask user to confirm: "I detected you want [format]. Is this correct?"

**Alternatives Considered**:
- Explicit flags (`--format=epic`): Rejected—adds cognitive load, less natural than keyword detection
- Always prompt for format: Rejected—redundant when user explicitly says "30-chapter novel"

### TD-8: Gap Filling and Inconsistency Resolution

**Choice**: concept-developer agent fills gaps intelligently; inconsistencies pause generation for user resolution.

**Requirements**: REQ-F-5, REQ-F-6

**Gap Filling Strategy**:
- Missing antagonist → generate opposing force based on protagonist's goal
- Missing supporting cast → create 2-3 characters serving narrative functions (mentor, ally, obstacle)
- Missing world mechanics → derive from selected world file or create original
- Missing chapter breakdown → generate based on format guidelines (e.g., 30 chapters for serialized)

**Inconsistency Handling**:
- Agent detects: contradictory character traits, timeline impossibilities, world rule violations
- Agent pauses: presents inconsistencies to user before generating PLAN.md
- User resolves: chooses which version is canonical, or provides clarification
- Agent proceeds: with resolved inconsistencies documented

**Alternatives Considered**:
- Reject sparse input: Rejected—violates REQ-F-5's "generate missing information" requirement
- Auto-resolve inconsistencies: Rejected—user may have intentional reasons (unreliable narrator, etc.)

### TD-9: Quality Rubrics - Standard Template with Story-Specific Customization

**Choice**: Use standard 6-category template; concept-developer adds story-specific checks to each category.

**Requirements**: REQ-F-23

**Template Structure** (from story-bible-schema.md):
1. World Consistency (5 checks) - standard + 1-2 world-specific
2. Character Voice (5 checks) - standard
3. Prose Clarity (5 checks) - standard
4. Dialogue Authenticity (5 checks) - standard
5. Plot Logic (5 checks) - standard + 1-2 story-specific
6. Thematic Alignment (5 checks) - standard + story themes

**Customization Examples**:
- Mystery lens → add "clue placement" to Plot Logic
- Telvaren world → add "memory mechanics consistency" to World Consistency

**Alternatives Considered**:
- Fully generated per-story: Rejected—too much agent work, inconsistent quality
- Purely standard template: Rejected—misses story-specific needs per spec

### TD-10: Final Read-Through Agent

**Choice**: A dedicated final-review agent reviews completed novel in batches, carrying notes between batches.

**Requirements**: REQ-F-29, REQ-F-30

**Batch Review Strategy**:
- Process 3-5 chapters per batch (fits in context)
- Maintain `final-review-notes.md` with cumulative observations
- Note format: Strengths, Issues, Continuity Checks, Carry-Forward Notes per batch
- Final batch produces overall assessment

**Note Carrying Mechanism**:
- Each batch reads previous `final-review-notes.md`
- Agent extracts "Carry-Forward Notes" section as context
- Appends new batch section to file
- Enables holistic view despite context limits

**Alternatives Considered**:
- Single-pass full novel review: Rejected—exceeds context limits for 30+ chapters
- No final review: Rejected—violates REQ-F-29

### TD-11: User Approval Workflow - Plan Only

**Choice**: User approval required only for initial plan; chapters auto-generate with exception handling for errors.

**Requirements**: REQ-F-31, REQ-F-32, REQ-F-33, REQ-F-34

**Approval Gates**:
1. **Plan approval** (required): Present PLAN.md summary, user approves or requests changes
2. **Chapter generation** (automatic): No per-chapter approval after plan approved
3. **Error handling** (exception): Continuity errors, quality failures escalate to user only when auto-resolution fails

**User Issue Flagging**:
- User can interrupt: "I noticed an issue in chapter 5..."
- Orchestrator handles: same as continuity-validator findings
- Options: revise chapter, mark as intentional, note for future chapters

**Alternatives Considered**:
- Per-chapter approval: Rejected—violates REQ-F-32, impractical for 30+ chapters
- No user approval at all: Rejected—violates REQ-F-31, users need plan control

### TD-12: Story Compiler Skill

**Choice**: Implement compilation as a skill (not command or agent) that stitches chapters into full novel.

**Requirements**: REQ-F-39, REQ-F-40, REQ-F-41, REQ-F-42

**Compilation Process**:
1. Read metadata.json for story info
2. Read all chapter files in order
3. Generate frontmatter (title, format, total chapters, word count, date)
4. Generate TOC with chapter titles and anchors
5. Concatenate chapters with separators
6. Append story bible reference note
7. Write to `.story-state/[Story]/[Story-Title]-FULL.md`

**Skill vs. Agent vs. Command**:
- Skill chosen: Simple, deterministic task; no creative decisions; user invokes when ready

**Alternatives Considered**:
- Compile on completion: Rejected—user may want to edit chapters first
- ZIP archive output: Rejected—single markdown more portable, easier to review

### TD-13: Size Limits and Monitoring

**Choice**: Soft warnings at defined thresholds; no hard blocks.

**Requirements**: REQ-F-54, REQ-F-55, REQ-NF-5

**Thresholds**:
- Chapter length: Warn at >10,000 words, suggest splitting
- Story bible characters: Warn at >100 characters (informational)
- Story bible locations: Warn at >200 locations (informational)

**Monitoring Points**:
- Chapter word count: prose-writer reports in frontmatter, orchestrator checks
- Story bible size: orchestrator checks periodically (every 5 chapters)

**User Override**: All warnings can be acknowledged and overridden per REQ-NF-5 (no hard limits)

**Alternatives Considered**:
- Hard enforcement: Rejected—violates REQ-NF-5
- No monitoring: Rejected—users benefit from awareness of scale

## Data Model

Defined in existing `docs/story-bible-schema.md`. Key entities:

| Entity | Location | Purpose |
|--------|----------|---------|
| PLAN.md | `.story-state/[Story]/` | Master plan with chapter summaries |
| metadata.json | `.story-state/[Story]/` | Progress tracking, checkpoint state |
| Character files | `.story-state/[Story]/characters/` | Character profiles |
| Chapter files | `.story-state/[Story]/chapters/` | Generated prose |
| quality-rubrics.md | `.story-state/[Story]/` | Validation criteria |
| world-state/ | `.story-state/[Story]/world-state/` | Mechanics, timeline, locations |
| plot-threads/ | `.story-state/[Story]/plot-threads/` | Thread tracking |

No schema changes needed—existing schema supports all requirements.

## Integration Points

### story-engine-reference Skill

- **Used by**: All creative agents (concept-developer, character-builder, prose-writer)
- **Pattern**: Agent invokes skill, reads specific files based on task
- **Files**: theory/, worlds/, lenses/, formats/

### .story-state/ Directory

- **Created by**: write-story.md command (initial structure)
- **Written by**: All agents (their domain files)
- **Read by**: All agents (context they need)
- **User accessible**: Yes, for manual inspection/editing

### Existing Commands

- **`/plan-plot`**: Can generate outline files consumed by write-story
- **`/develop-character`**: Standalone character development (unchanged)
- **`/review-story`**: Spawns continuity-validator on demand (REQ-F-43, REQ-F-44)

## Error Handling, Performance, Security

### Error Strategy

Pattern-based error handling extracted to `utils/agent-error-pattern.md`:

1. **Agent spawn failures**: Retry once, then escalate with diagnostics
2. **File write failures**: Preserve in-memory, offer retry/alternate location
3. **Corrupted files**: Report specific errors, offer recovery options
4. **Empty chapter generation**: Retry with explicit instruction, then escalate

Agents reference pattern rather than implementing inline.

### Performance Approach

- Agents load theory on demand, not upfront
- State passes through files, not context accumulation
- Each agent invocation starts fresh with focused context
- Chapter generation is inherently sequential (can't parallelize narrative)

### Security Measures

- Path validation: Reject `..` in user-provided paths (directory traversal)
- File existence checks before reads
- No execution of user-provided content

## Testing Strategy

### Unit Testing Approach

Each agent tested independently:
- **concept-developer**: Given sparse input → produces valid PLAN.md
- **character-builder**: Given PLAN.md → produces valid character files
- **prose-writer**: Given chapter summary + context → produces chapter prose
- **quality-checker**: Given chapter → produces validation report
- **continuity-validator**: Given chapters → detects planted contradictions

### Integration Testing Scenarios

1. **Full novel generation**: Natural language → 10-chapter story with all validation
2. **Resume from interruption**: Stop at chapter 5, resume, complete to chapter 10
3. **Quality retry loop**: Plant quality issue, verify retry and resolution
4. **Continuity detection**: Plant contradiction, verify detection and user choice

### Validation Approach

- Command file line counts monitored (warn if >500, review if >800)
- Agent file line counts monitored (warn if >400)
- Acceptance tests from spec (10 scenarios) serve as E2E tests

## Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Existing agents already oversized (1890, 1497 lines) | Certain | M | Refactor agents as part of rewrite, not preserve |
| Agent orchestration adds latency | M | L | Acceptable tradeoff for context efficiency |
| Resume state corruption | L | M | Validate .story-state/ on load, offer reinit |
| Theory loading ambiguity (TD-4) | M | L | Each agent definition specifies required theory modules explicitly |
| Multi-agent debugging complexity | H | M | Add logging to metadata.json generation_notes; include agent invocation trail |
| File state race conditions (TD-3) | L | M | Sequential generation prevents; warn against parallel sessions |

## Dependencies

### Technical

- Existing story-engine-reference skill (no changes needed)
- Existing story-bible-schema.md (no changes needed)
- Claude Code Task tool for agent spawning

### Work Dependencies

- **Before starting**: Accept spec update (REQ-NF-8 added)
- **Parallel possible**: Agent refactoring can proceed independently once interfaces defined

## Open Questions

None - all questions resolved:
- Quality rubrics approach resolved in TD-10: Standard template with story-specific customization

## Implementation Sequence

1. **Create shared patterns**: agent-error-pattern.md, file-validation-pattern.md
2. **Rewrite write-story.md**: Orchestration command (~400-600 lines) - input parsing, workflow loop, agent spawning, state tracking
3. **Refactor concept-developer.md**: Trim to ~250-400 lines, reference theory via skill
4. **Refactor character-builder.md**: Trim to ~200-300 lines
5. **Refactor prose-writer.md**: Trim to ~250-400 lines
6. **Refactor quality-checker.md**: Trim to ~200-300 lines
7. **Refactor continuity-validator.md**: Trim to ~250-400 lines
8. **Create final-review.md**: Batch review agent (~200-300 lines)
9. **Create story-compiler skill**: Compilation skill (~100-150 lines)
10. **Update review-story.md**: Reference continuity-validator agent
11. **Integration testing**: Run acceptance scenarios
