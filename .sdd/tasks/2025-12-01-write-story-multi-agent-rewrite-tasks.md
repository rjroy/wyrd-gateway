---
specification: [.sdd/specs/2025-11-16-write-story-multi-agent-rewrite.md](./../specs/2025-11-16-write-story-multi-agent-rewrite.md)
plan: [.sdd/plans/2025-12-01-write-story-multi-agent-rewrite-plan.md](./../plans/2025-12-01-write-story-multi-agent-rewrite-plan.md)
status: Ready for Implementation
version: 1.0.0
created: 2025-12-01
last_updated: 2025-12-01
authored_by:
  - Ronald Roy <gsdwig@gmail.com>
---

# Write-Story Multi-Agent Rewrite - Task Breakdown

## Task Summary
Total: 16 tasks | Complexity Distribution: 4×S, 8×M, 4×L

## Current State Analysis

| Component | Current Lines | Target Lines | Status |
|-----------|--------------|--------------|--------|
| write-story.md | 3,980 | 400-600 | Rewrite required |
| continuity-validator.md | 1,890 | 250-400 | Major refactor |
| quality-checker.md | 1,497 | 200-300 | Major refactor |
| prose-writer.md | 950 | 250-400 | Moderate refactor |
| character-builder.md | 766 | 200-300 | Moderate refactor |
| concept-developer.md | 656 | 250-400 | Moderate refactor |
| final-review.md | N/A | 200-300 | New agent |
| story-compiler | 502 (exists) | 100-150 | Review/adjust |

## Foundation Tasks

### TASK-001: Create agent-error-pattern.md
**Priority**: Critical | **Complexity**: S | **Dependencies**: None

**Description**: Extract common error handling logic to a reusable pattern document. All agents will reference this instead of duplicating ~50 lines of retry/escalation logic inline.

**Acceptance Criteria**:
- [ ] Pattern covers retry-once-on-failure logic
- [ ] Defines diagnostic information format for user reporting
- [ ] Includes user choice presentation template
- [ ] Documents recovery options structure
- [ ] Follows REQ-F-45 through REQ-F-53 error requirements

**Files**: Create: `story-engine-wyrd/utils/agent-error-pattern.md`

**Testing**: Agents can reference pattern without duplication; error handling instructions are <30 lines in agents

---

### TASK-002: Create file-validation-pattern.md
**Priority**: Critical | **Complexity**: S | **Dependencies**: None

**Description**: Extract file path security validation and existence checking to a reusable pattern. Includes directory traversal prevention, file existence checks, and markdown format validation.

**Acceptance Criteria**:
- [ ] Security validation for `..` directory traversal
- [ ] File existence check pattern
- [ ] Markdown frontmatter validation pattern
- [ ] Error message formats defined

**Files**: Create: `story-engine-wyrd/utils/file-validation-pattern.md`

**Testing**: All commands/agents can reference pattern; validation logic is <20 lines in callers

---

## Command Rewrite Tasks

### TASK-003: Rewrite write-story.md orchestration core
**Priority**: Critical | **Complexity**: L | **Dependencies**: TASK-001, TASK-002

**Description**: Complete rewrite of write-story.md as a pure orchestration command. Must contain ONLY: input parsing, format detection, workflow routing, agent spawning, state tracking, and user approval flow. All creative work delegated to agents.

**Acceptance Criteria**:
- [ ] Final line count: 400-600 lines
- [ ] Input parsing handles all 3 types (resume, file ref, natural language)
- [ ] Format detection with user confirmation
- [ ] Spawns concept-developer for plan generation
- [ ] Spawns character-builder per character
- [ ] Chapter loop spawns prose-writer → quality-checker per chapter
- [ ] Continuity checkpoint spawns continuity-validator every N chapters
- [ ] References agent-error-pattern.md for error handling
- [ ] References file-validation-pattern.md for path security
- [ ] No inline prose generation, character development, or theory loading
- [ ] Updates metadata.json after each step

**Files**: Modify: `story-engine-wyrd/commands/write-story.md`

**Testing**:
- Command loads with minimal context (<600 lines)
- All creative tasks delegate to agents
- Full workflow test: natural language → plan approval → chapter generation

---

### TASK-004: Implement resume workflow in write-story.md
**Priority**: High | **Complexity**: M | **Dependencies**: TASK-003

**Description**: Add resume operation handling within the orchestration command. Reads metadata.json, determines last completed chapter, validates story bible integrity, continues chapter loop.

**Acceptance Criteria**:
- [ ] Detects `continue` keyword in input
- [ ] Validates plan file path exists
- [ ] Reads metadata.json for current state
- [ ] Identifies last completed chapter
- [ ] Handles partial chapters (triggers rewrite)
- [ ] Continues chapter loop from correct position
- [ ] Handles conflicting plan files (REQ-F-52)

**Files**: Modify: `story-engine-wyrd/commands/write-story.md`

**Testing**: Stop at chapter 5, resume, verify continues from chapter 6

---

## Agent Refactoring Tasks

### TASK-005: Refactor concept-developer.md
**Priority**: High | **Complexity**: M | **Dependencies**: TASK-001

**Description**: Refactor to ~250-400 lines by extracting inline theory to reference skill invocations. Agent loads narrative-structure + world + lens via story-engine-reference skill on demand.

**Acceptance Criteria**:
- [ ] Final line count: 250-400 lines
- [ ] Invokes story-engine-reference skill for theory loading
- [ ] Loads narrative-structure theory module
- [ ] Loads world file based on user selection
- [ ] Loads lens file if specified
- [ ] Gap filling for sparse input (REQ-F-5)
- [ ] Inconsistency detection and user questioning (REQ-F-6)
- [ ] Generates quality-rubrics.md with standard template + story-specific customizations (TD-9)
- [ ] References agent-error-pattern.md for error handling

**Files**: Modify: `story-engine-wyrd/agents/concept-developer.md`

**Testing**: Given sparse input, produces valid PLAN.md with filled gaps

---

### TASK-006: Refactor character-builder.md
**Priority**: High | **Complexity**: M | **Dependencies**: TASK-001

**Description**: Refactor to ~200-300 lines. Agent loads character-development theory + world via skill. Focuses on single-character profile generation per invocation.

**Acceptance Criteria**:
- [ ] Final line count: 200-300 lines
- [ ] Invokes story-engine-reference skill for theory loading
- [ ] Loads character-development theory module
- [ ] Loads world file for world-consistent character creation
- [ ] Single-purpose: one character profile per invocation
- [ ] Outputs to appropriate character file (protagonist-/antagonist-/supporting-)
- [ ] References agent-error-pattern.md for error handling

**Files**: Modify: `story-engine-wyrd/agents/character-builder.md`

**Testing**: Given PLAN.md, produces valid character file matching schema

---

### TASK-007: Refactor prose-writer.md
**Priority**: High | **Complexity**: M | **Dependencies**: TASK-001

**Description**: Refactor to ~250-400 lines. Agent loads prose-craft + dialogue-voice theory via skill. Generates single chapter per invocation, maintains voice consistency via character file reading.

**Acceptance Criteria**:
- [ ] Final line count: 250-400 lines
- [ ] Invokes story-engine-reference skill for theory loading
- [ ] Loads prose-craft and dialogue-voice theory modules
- [ ] Reads relevant character files for voice consistency
- [ ] Reads previous chapter(s) for narrative continuity
- [ ] Generates single chapter per invocation
- [ ] Includes word count in frontmatter
- [ ] References agent-error-pattern.md for error handling

**Files**: Modify: `story-engine-wyrd/agents/prose-writer.md`

**Testing**: Given chapter summary + context, produces coherent chapter prose

---

### TASK-008: Refactor quality-checker.md
**Priority**: High | **Complexity**: L | **Dependencies**: TASK-001

**Description**: Major refactor from 1,497 lines to ~200-300 lines. Remove inline rubric definitions (now in quality-rubrics.md per story). Focus on reading rubrics file and validating chapter against it.

**Acceptance Criteria**:
- [ ] Final line count: 200-300 lines
- [ ] Reads quality-rubrics.md for validation criteria
- [ ] Validates against all 6 rubric categories (30 total items)
- [ ] Reads character files for voice/trait validation
- [ ] Reads world-state files for consistency validation
- [ ] Outputs validation report with specific line references
- [ ] Returns clear pass/fail decision for orchestrator
- [ ] References agent-error-pattern.md for error handling

**Files**: Modify: `story-engine-wyrd/agents/quality-checker.md`

**Testing**: Given chapter with planted issue, correctly identifies and reports it

---

### TASK-009: Refactor continuity-validator.md
**Priority**: High | **Complexity**: L | **Dependencies**: TASK-001

**Description**: Major refactor from 1,890 lines to ~250-400 lines. Remove verbose search pattern documentation; focus on systematic Grep-based contradiction detection. Uses canonical story bible files as source of truth.

**Acceptance Criteria**:
- [ ] Final line count: 250-400 lines
- [ ] Uses Grep tool for pattern matching (not manual reading)
- [ ] Validates 4 contradiction categories: character, world, timeline, plot
- [ ] Cross-references against canonical story bible files
- [ ] Outputs detailed report with chapter:line references
- [ ] Configurable checkpoint interval (default: 3 chapters)
- [ ] Updates metadata.json continuity_checkpoints array
- [ ] References agent-error-pattern.md for error handling

**Files**: Modify: `story-engine-wyrd/agents/continuity-validator.md`

**Testing**: Given chapters with planted contradiction, correctly detects and reports it

---

### TASK-010: Create final-review.md agent
**Priority**: Medium | **Complexity**: M | **Dependencies**: TASK-001

**Description**: New agent for batch review of completed novel. Processes 3-5 chapters per batch, maintains progressive notes in final-review-notes.md, carries context between batches.

**Acceptance Criteria**:
- [ ] Line count: 200-300 lines
- [ ] Processes configurable batch size (default: 3-5 chapters)
- [ ] Reads previous final-review-notes.md section
- [ ] Extracts carry-forward notes as context
- [ ] Outputs: Strengths, Issues, Continuity Checks, Carry-Forward Notes
- [ ] Final batch produces overall assessment
- [ ] References agent-error-pattern.md for error handling

**Files**: Create: `story-engine-wyrd/agents/final-review.md`

**Testing**: Given 10 chapters, processes in batches, produces coherent cumulative review

---

## Skill Tasks

### TASK-011: Review and optimize story-compiler skill
**Priority**: Medium | **Complexity**: S | **Dependencies**: None

**Description**: Review existing story-compiler skill (502 lines) against target (100-150 lines). Ensure it handles compilation correctly per TD-12: frontmatter, TOC, chapter concatenation, metadata.

**Acceptance Criteria**:
- [ ] Final line count: 100-150 lines (if reduction possible)
- [ ] Generates title page with metadata
- [ ] Generates TOC with chapter titles and anchors
- [ ] Concatenates chapters with separators
- [ ] Appends story bible reference note
- [ ] Outputs to `.story-state/[Story]/[Story-Title]-FULL.md`

**Files**: Modify: `story-engine-wyrd/skills/story-compiler/SKILL.md`

**Testing**: Given completed chapters, produces valid compiled novel document

---

### TASK-012: Update story-engine-reference skill for agent theory loading
**Priority**: Medium | **Complexity**: S | **Dependencies**: TASK-005, TASK-006, TASK-007

**Description**: Verify story-engine-reference skill supports agent-specific theory loading patterns. Document which theory modules each agent should load.

**Acceptance Criteria**:
- [ ] SKILL.md documents theory module loading patterns
- [ ] Clear mapping: concept-developer → narrative-structure, world, lens
- [ ] Clear mapping: character-builder → character-development, world
- [ ] Clear mapping: prose-writer → prose-craft, dialogue-voice
- [ ] Theory files accessible via skill invocation

**Files**: Modify: `story-engine-wyrd/skills/story-engine-reference/SKILL.md`

**Testing**: Each agent can load its required theory modules via skill

---

## Integration Tasks

### TASK-013: Update review-story.md command
**Priority**: Low | **Complexity**: S | **Dependencies**: TASK-009

**Description**: Update review-story.md to spawn refactored continuity-validator agent on demand per REQ-F-43, REQ-F-44.

**Acceptance Criteria**:
- [ ] Accepts story directory path parameter
- [ ] Spawns continuity-validator agent
- [ ] Reports findings to user

**Files**: Modify: `story-engine-wyrd/commands/review-story.md`

**Testing**: `/review-story .story-state/[Story]/` triggers validation and reports results

---

### TASK-014: Integration test - full novel workflow
**Priority**: High | **Complexity**: L | **Dependencies**: TASK-003, TASK-004, TASK-005, TASK-006, TASK-007, TASK-008, TASK-009, TASK-010

**Description**: End-to-end test of complete novel generation workflow. Natural language input → 10-chapter story with all validation.

**Acceptance Criteria**:
- [ ] Natural language input successfully parsed
- [ ] Plan generated and approved
- [ ] Characters generated (protagonist, antagonist, 2 supporting)
- [ ] 10 chapters generated with quality checks
- [ ] Continuity validation at chapters 3, 6, 9
- [ ] Final review on completion
- [ ] All files in correct `.story-state/` structure

**Files**: None (testing only)

**Testing**: Full 10-chapter generation succeeds with all agents coordinating

---

### TASK-015: Integration test - resume workflow
**Priority**: High | **Complexity**: M | **Dependencies**: TASK-014

**Description**: Test session resumption after interruption. Stop at chapter 5, resume, complete to chapter 10.

**Acceptance Criteria**:
- [ ] Resume correctly identifies chapter 5 as last complete
- [ ] Continues from chapter 6 without duplication
- [ ] Maintains continuity across session break
- [ ] Final state identical to uninterrupted run

**Files**: None (testing only)

**Testing**: Interrupted workflow resumes correctly and completes

---

### TASK-016: Line count verification and documentation
**Priority**: Medium | **Complexity**: S | **Dependencies**: All other tasks

**Description**: Final verification that all components meet line count targets. Update CLAUDE.md if component list changed.

**Acceptance Criteria**:
- [ ] write-story.md: 400-600 lines ✓
- [ ] concept-developer.md: 250-400 lines ✓
- [ ] character-builder.md: 200-300 lines ✓
- [ ] prose-writer.md: 250-400 lines ✓
- [ ] quality-checker.md: 200-300 lines ✓
- [ ] continuity-validator.md: 250-400 lines ✓
- [ ] final-review.md: 200-300 lines ✓
- [ ] story-compiler: 100-150 lines ✓
- [ ] CLAUDE.md updated if needed

**Files**:
- Verify: All agent/command files
- Potentially modify: `CLAUDE.md`

**Testing**: `wc -l` confirms all targets met

---

## Dependency Graph
```
TASK-001 (error pattern) ──┬──> TASK-003 (write-story)
                           ├──> TASK-005 (concept-developer)
                           ├──> TASK-006 (character-builder)
                           ├──> TASK-007 (prose-writer)
                           ├──> TASK-008 (quality-checker)
                           ├──> TASK-009 (continuity-validator)
                           └──> TASK-010 (final-review)

TASK-002 (file pattern) ───────> TASK-003 (write-story)

TASK-003 (write-story) ────────> TASK-004 (resume workflow)

TASK-005/006/007 ──────────────> TASK-012 (reference skill update)

TASK-009 (continuity-validator) > TASK-013 (review-story update)

TASK-003/004/005/006/007/008/009/010 ─> TASK-014 (integration test)

TASK-014 ──────────────────────> TASK-015 (resume test)

ALL TASKS ─────────────────────> TASK-016 (verification)
```

## Implementation Order

**Phase 1** (Foundation - 2 S tasks): TASK-001, TASK-002
- Can be done in parallel
- Blocks all agent/command work

**Phase 2** (Core Agents - 4 M tasks): TASK-005, TASK-006, TASK-007, TASK-010
- Can proceed in parallel after Phase 1
- Lower complexity refactors

**Phase 3** (Complex Refactors - 2 L tasks): TASK-008, TASK-009
- More intensive refactoring
- Can proceed in parallel with Phase 2

**Phase 4** (Command Rewrite - 1 L + 1 M): TASK-003, TASK-004
- TASK-003 after Phase 1; TASK-004 after TASK-003
- Core orchestration rewrite

**Phase 5** (Skills & Updates - 3 S tasks): TASK-011, TASK-012, TASK-013
- TASK-012 after Phase 2 agents complete
- Lower priority, can interleave

**Phase 6** (Integration - 1 L + 1 M + 1 S): TASK-014, TASK-015, TASK-016
- Sequential testing
- Final verification

## Notes

- **Parallelization**: Phase 1 tasks parallel; Phase 2/3 agents can parallel; Phase 5 skills can parallel
- **Critical path**: TASK-001 → TASK-003 → TASK-004 → TASK-014 → TASK-015 → TASK-016
- **Risk mitigation**: Existing agents work but are oversized; refactoring reduces size without breaking functionality
- **Backward compatibility**: Maintain existing command invocation patterns; only internal restructuring
