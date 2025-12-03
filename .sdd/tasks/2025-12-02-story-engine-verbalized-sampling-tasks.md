---
specification: [.sdd/specs/2025-12-02-story-engine-verbalized-sampling.md](./../specs/2025-12-02-story-engine-verbalized-sampling.md)
plan: [.sdd/plans/2025-12-02-story-engine-verbalized-sampling-plan.md](./../plans/2025-12-02-story-engine-verbalized-sampling-plan.md)
status: Ready for Implementation
version: 1.0.0
created: 2025-12-02
last_updated: 2025-12-02
authored_by:
  - Ronald Roy <gsdwig@gmail.com>
---

# Story Engine Verbalized Sampling - Task Breakdown

## Task Summary
Total: 12 tasks | Complexity Distribution: 4×S, 6×M, 2×L

## Foundation

### TASK-001: Create Sample File Schema Documentation
**Priority**: High | **Complexity**: S | **Dependencies**: None

**Description**: Document the three sample file schemas (concept, character, chapter) in story-bible-schema.md for reference by all VS-enabled agents.

**Acceptance Criteria**:
- [ ] `concept-samples.md` schema added to story-bible-schema.md
- [ ] `character-samples-[name].md` schema added
- [ ] `chapter-[NN]-samples.md` schema added
- [ ] Schema includes frontmatter fields, diversity_dimensions, probability format
- [ ] Schema matches plan Data Model section exactly

**Files**: Modify: `story-engine-wyrd/docs/story-bible-schema.md`

**Testing**: Manual review - schemas parseable and complete

---

### TASK-002: Create sampling-curator Agent
**Priority**: Critical | **Complexity**: L | **Dependencies**: TASK-001

**Description**: Create new sampling-curator agent adapted from music-engine-rowan pattern. Handles sample file parsing, selection modes (user-choice, auto-select, auto-recommend), user interaction via AskUserQuestion, destination file writing, phase status updates, and cleanup.

**Acceptance Criteria**:
- [ ] Agent file created at `story-engine-wyrd/agents/sampling-curator.md`
- [ ] Supports three selection modes: `user-choice`, `auto-select`, `auto-recommend`
- [ ] Parses sample files with probability and differentiator extraction
- [ ] Displays diversity_dimensions when presenting options
- [ ] Writes selected content to appropriate destination (concept-approved.md, character files, chapter files)
- [ ] Updates phase status in story metadata
- [ ] Handles cleanup (delete samples after selection)
- [ ] Implements error handling per REQ-F-25 through REQ-F-28
- [ ] Handles equal-probability edge case (REQ-F-29)
- [ ] Supports "show all options" override for auto-select mode

**Files**: Create: `story-engine-wyrd/agents/sampling-curator.md`

**Testing**:
- Parse sample files with valid/malformed probabilities
- Verify selection modes route correctly
- Verify cleanup deletes sample files
- Verify destination files written correctly

---

## Agent Modifications

### TASK-003: Add VS-CoT to concept-developer Agent
**Priority**: High | **Complexity**: M | **Dependencies**: TASK-001

**Description**: Modify concept-developer agent to generate k=5 concept candidates with VS-CoT prompting. Output to `concept-samples.md` instead of directly to PLAN.md. Include diversity dimensions exploration before generation.

**Acceptance Criteria**:
- [ ] VS-CoT exploration section added (think through 4 dimensions before generating)
- [ ] Generates 5 distinct concepts with probability scores (sum ~1.0)
- [ ] Each candidate includes differentiator and diversity_dimensions
- [ ] Outputs to `concept-samples.md` with correct schema
- [ ] Does NOT generate quality-rubrics.md or supporting files (deferred to post-selection)
- [ ] Diversity dimensions: narrative-voice, structural-approach, emotional-arc, thematic-focus

**Files**: Modify: `story-engine-wyrd/agents/concept-developer.md`

**Testing**: Run concept-developer, verify 5 candidates in sample file with correct schema

---

### TASK-004: Add VS-CoT to character-builder Agent
**Priority**: High | **Complexity**: M | **Dependencies**: TASK-001

**Description**: Modify character-builder agent to generate k=5 character interpretation candidates with VS-CoT prompting. Output to `character-samples-[name].md` instead of directly to character files.

**Acceptance Criteria**:
- [ ] VS-CoT exploration section added (think through 4 dimensions before generating)
- [ ] Generates 5 distinct character interpretations with probability scores
- [ ] Each candidate includes differentiator and diversity_dimensions
- [ ] Outputs to `character-samples-[name].md` with correct schema
- [ ] Diversity dimensions: arc-type, voice-style, fear-desire-balance, relationship-dynamics

**Files**: Modify: `story-engine-wyrd/agents/character-builder.md`

**Testing**: Run character-builder, verify 5 candidates in sample file with correct schema

---

### TASK-005: Add VS-CoT to prose-writer Agent
**Priority**: High | **Complexity**: L | **Dependencies**: TASK-001

**Description**: Modify prose-writer agent to generate k=5 chapter variation candidates with VS-CoT prompting. Output to `chapter-[NN]-samples.md` instead of directly to chapter files. Include word count per sample.

**Acceptance Criteria**:
- [ ] VS-CoT exploration section added (think through 4 dimensions before generating)
- [ ] Generates 5 distinct chapter versions with probability scores
- [ ] Each candidate includes differentiator, diversity_dimensions, and word count
- [ ] Outputs to `chapter-[NN]-samples.md` with correct schema
- [ ] Diversity dimensions: scene-construction, pacing-rhythm, dialogue-density, atmospheric-approach
- [ ] All 5 candidates meet minimum quality bar (no filler)

**Files**: Modify: `story-engine-wyrd/agents/prose-writer.md`

**Testing**: Run prose-writer, verify 5 candidates in sample file with correct schema and word counts

---

## Orchestration

### TASK-006: Add Concept Selection to write-story Command
**Priority**: High | **Complexity**: M | **Dependencies**: TASK-002, TASK-003

**Description**: Modify write-story command to spawn sampling-curator after concept-developer with `selection_mode=user-choice`. Add intermediate `concept-approved.md` file handling. Update metadata phase tracking.

**Acceptance Criteria**:
- [ ] After concept-developer: spawns sampling-curator with `selection_mode=user-choice`
- [ ] Waits for selection before proceeding
- [ ] Creates `concept-approved.md` from selected sample
- [ ] Updates metadata: `current_phase` transitions `concept-sampling` → `concept-approved`
- [ ] Generates full PLAN.md from approved concept (spawns concept-developer again or dedicated step)

**Files**: Modify: `story-engine-wyrd/commands/write-story.md`

**Testing**: Full concept workflow produces concept-samples.md, user selects, concept-approved.md created

---

### TASK-007: Add Character Selection to write-story Command
**Priority**: High | **Complexity**: M | **Dependencies**: TASK-002, TASK-004

**Description**: Modify write-story command to spawn sampling-curator after each character-builder invocation with `selection_mode=user-choice`. Update metadata phase tracking per character.

**Acceptance Criteria**:
- [ ] After each character-builder: spawns sampling-curator with `selection_mode=user-choice`
- [ ] Per-character selection (not batched)
- [ ] Selected character written to character file in correct format
- [ ] Metadata updated per character completion
- [ ] Sample file cleaned up after each selection

**Files**: Modify: `story-engine-wyrd/commands/write-story.md`

**Testing**: Character workflow produces character-samples-[name].md per character, user selects each

---

### TASK-008: Add Prose Auto-Selection to write-story Command
**Priority**: High | **Complexity**: M | **Dependencies**: TASK-002, TASK-005

**Description**: Modify write-story command to spawn sampling-curator after each prose-writer invocation with `selection_mode=auto-select`. Handle "show all options" override request.

**Acceptance Criteria**:
- [ ] After each prose-writer: spawns sampling-curator with `selection_mode=auto-select`
- [ ] Auto-selects highest probability candidate without user prompt
- [ ] Selected chapter written to chapter file
- [ ] Supports user override: "show all options" switches to `selection_mode=user-choice`
- [ ] Sample file cleaned up after selection
- [ ] Metadata updated per chapter completion

**Files**: Modify: `story-engine-wyrd/commands/write-story.md`

**Testing**: Prose workflow auto-selects, override triggers user-choice mode

---

## State Management

### TASK-009: Add VS Phase States to Metadata Schema
**Priority**: Medium | **Complexity**: S | **Dependencies**: None

**Description**: Update metadata.json schema to support VS intermediate states (`-sampling` and `-approved` suffixes). Document in story-bible-schema.md.

**Acceptance Criteria**:
- [ ] `current_phase` supports: `concept-sampling`, `concept-approved`, `character-sampling`, `character-approved`, `prose-sampling`, `prose-approved`
- [ ] Schema documented in story-bible-schema.md
- [ ] Resume logic can detect and handle intermediate VS states

**Files**: Modify: `story-engine-wyrd/docs/story-bible-schema.md`

**Testing**: Create test metadata.json with each new phase value, verify JSON parsing succeeds and values recognized

---

### TASK-010: Add Resume Logic for VS Phases
**Priority**: Medium | **Complexity**: M | **Dependencies**: TASK-006, TASK-007, TASK-008, TASK-009

**Description**: Enhance write-story resume workflow to handle interruption during VS phases. If sample file exists but selection not made, resume from selection step.

**Acceptance Criteria**:
- [ ] Detects `-sampling` phase states in metadata
- [ ] If `concept-samples.md` exists and `concept-approved.md` doesn't, spawns curator for selection
- [ ] If `character-samples-[name].md` exists, spawns curator for that character
- [ ] If `chapter-[NN]-samples.md` exists, spawns curator for that chapter
- [ ] Cancelled selection (REQ-F-27) resumes correctly

**Files**: Modify: `story-engine-wyrd/commands/write-story.md`

**Testing**: Interrupt at each VS phase, verify resume prompts for selection

---

## Integration

### TASK-011: Create concept-approved.md Handler
**Priority**: Medium | **Complexity**: S | **Dependencies**: TASK-002

**Description**: Add logic to generate full PLAN.md from concept-approved.md via second concept-developer invocation with "expand from approved concept" mode.

**Acceptance Criteria**:
- [ ] Reads selected concept from `concept-approved.md`
- [ ] Generates complete PLAN.md with all chapter summaries
- [ ] Generates quality-rubrics.md from approved concept
- [ ] Generates world-state/mechanics.md initialization
- [ ] Preserves selection metadata in PLAN.md frontmatter (selected_sample, selection_probability)

**Files**: Modify: `story-engine-wyrd/commands/write-story.md`, `story-engine-wyrd/agents/concept-developer.md`

**Testing**: After concept selection, verify PLAN.md contains all chapters from concept, quality-rubrics.md exists, world-state/mechanics.md initialized, selection metadata preserved in frontmatter

---

### TASK-012: Update Plugin Manifest
**Priority**: Low | **Complexity**: S | **Dependencies**: TASK-002

**Description**: Add sampling-curator agent to story-engine-wyrd plugin manifest if required by plugin architecture.

**Acceptance Criteria**:
- [ ] sampling-curator agent registered in plugin manifest (if applicable)
- [ ] Agent discoverable by Task tool

**Files**: Modify: `story-engine-wyrd/.claude-plugin/plugin.json` (if needed)

**Testing**: Agent invocable via Task tool

---

## Dependency Graph
```
TASK-001 ──┬─> TASK-002 ──┬─> TASK-006 ──┐
           │              │              │
           ├─> TASK-003 ──┤              ├─> TASK-010
           │              │              │
           ├─> TASK-004 ──┼─> TASK-007 ──┤
           │              │              │
           └─> TASK-005 ──┴─> TASK-008 ──┘
                          │
                          └─> TASK-011
                          │
                          └─> TASK-012

TASK-009 ─────────────────────────────────> TASK-010
```

## Implementation Order
**Phase 1** (Foundation): TASK-001, TASK-009 (can parallelize)
**Phase 2** (Core Agents): TASK-002, TASK-003, TASK-004, TASK-005 (TASK-002 first, then 003-005 can parallelize)
**Phase 3** (Orchestration): TASK-006, TASK-007, TASK-008, TASK-011 (sequential by workflow order)
**Phase 4** (Polish): TASK-010, TASK-012 (can parallelize)

## Notes
- **Critical path**: TASK-001 → TASK-002 → TASK-006 → TASK-010
- **Parallelization**: TASK-003, TASK-004, TASK-005 after TASK-001 completes
- **Testing strategy**: Each agent modification (003-005) testable independently before orchestration integration
