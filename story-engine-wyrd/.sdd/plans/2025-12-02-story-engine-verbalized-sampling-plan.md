---
specification: [.sdd/specs/2025-12-02-story-engine-verbalized-sampling.md](./../specs/2025-12-02-story-engine-verbalized-sampling.md)
status: Approved
version: 1.0.0
created: 2025-12-02
last_updated: 2025-12-02
authored_by:
  - Ronald Roy <gsdwig@gmail.com>
---

# Story Engine Verbalized Sampling - Technical Plan

## Overview

This plan describes the integration of Verbalized Sampling (VS) into story-engine-wyrd, adapting the proven pattern from music-engine-rowan. The core strategy is to modify three existing generation agents (concept-developer, character-builder, prose-writer) to output to sample files instead of directly to destination files, then use a new sampling-curator agent to handle selection and cleanup.

The architecture preserves the existing three-phase workflow (concept → character → prose) while inserting a curation step after each VS-enabled generation phase. Concept and character phases use user-choice selection mode; prose phase uses auto-select mode with optional user override.

## Architecture

### System Context

VS integration sits between generation agents and destination files:

```
┌────────────────────┐      ┌─────────────────┐      ┌──────────────────┐
│ Generation Agent   │ ──▶  │ *-samples.md    │ ──▶  │ sampling-curator │
│ (concept/char/prose)│      │ (k=5 candidates)│      │ (selection logic)│
└────────────────────┘      └─────────────────┘      └──────────────────┘
                                                              │
                                                              ▼
                                                     ┌──────────────────┐
                                                     │ Destination File │
                                                     │ (approved content)│
                                                     └──────────────────┘
```

### Components

- **Modified Generation Agents**: concept-developer, character-builder, prose-writer - enhanced with VS prompting to generate k=5 candidates
- **Sample Files**: Temporary storage for VS candidates with standardized schema
- **sampling-curator Agent**: Selection logic, user interaction, cleanup - adapted from music-engine-rowan
- **write-story Command**: Enhanced orchestration to spawn curator after each VS-enabled phase

### Data Flow

1. User invokes `/write-story`
2. write-story spawns concept-developer with VS mode
3. concept-developer outputs `concept-samples.md` (5 candidates)
4. write-story spawns sampling-curator with `selection_mode=user-choice`
5. User selects concept; curator writes to `concept-approved.md`, deletes samples
6. write-story spawns character-builder per character with VS mode
7. character-builder outputs `character-samples-[name].md` per character
8. write-story spawns sampling-curator per character with `selection_mode=user-choice`
9. User selects each character; curator writes to character files, deletes samples
10. write-story spawns prose-writer per chapter with VS mode
11. prose-writer outputs `chapter-[NN]-samples.md`
12. write-story spawns sampling-curator with `selection_mode=auto-select`
13. Curator auto-selects highest probability, writes to chapter file, deletes samples
14. Repeat for all chapters

## Technical Decisions

### TD-1: Adapt Existing Sampling-Curator Pattern
**Choice**: Port music-engine-rowan's sampling-curator agent with story-engine adaptations
**Requirements**: REQ-F-11, REQ-F-21, REQ-NF-4
**Rationale**: music-engine-rowan has a working sampling-curator implementation (185 lines) that handles parsing, selection modes, user interaction, and cleanup. Adapting this pattern provides a tested foundation. Key adaptations needed:
- Add story-specific sample types (concept, character, chapter)
- Add auto-select mode (music-engine uses auto-recommend, not auto-select)
- Add phase-status updates in story-state frontmatter

### TD-2: VS-CoT Prompting Approach
**Choice**: Implement VS-CoT (think before generating) for all VS-enabled agents
**Requirements**: REQ-F-16, REQ-F-17, REQ-NF-2
**Rationale**: VS-CoT has agents think through creative dimensions before generating candidates, improving diversity. The lyric-writer agent demonstrates this pattern effectively - it defines axes (craft method, structure, emotional emphasis, echo system) then explores different combinations. Story agents will use analogous axes:
- Concept: narrative voice, structural approach, emotional arc, thematic focus
- Character: arc type, voice style, fear/desire balance, relationship dynamics
- Prose: scene construction, pacing rhythm, dialogue density, atmospheric approach

### TD-3: Fixed k=5 Candidates
**Choice**: Hardcode k=5 for all VS phases
**Requirements**: REQ-F-1, explicit constraint (DO NOT generate fewer than 5)
**Rationale**: The spec mandates k=5 without configuration. This simplifies implementation and sets consistent user expectations. If future iteration wants configurable k, it would require spec revision.

### TD-4: Sample File Schema Alignment
**Choice**: Use music-engine-rowan's sample file schema with phase-specific content sections
**Requirements**: REQ-F-4
**Rationale**: music-engine-rowan's schema works well:
```yaml
---
title: "[Story/Character/Chapter Title]"
phase: [type]-sampling
created: YYYY-MM-DD
k: 5
---
# [Type] Samples
## Sample 1
**Probability: 0.XX**
**Differentiator:** [One-line description]
[Content...]
```
This schema is parseable, supports metadata, and separates samples clearly. Each phase adds domain-specific fields (e.g., character samples include `diversity_dimensions`).

### TD-5: Selection Mode Parameter
**Choice**: Implement three selection modes: `user-choice`, `auto-select`, `auto-recommend`
**Requirements**: REQ-F-9, REQ-F-10, REQ-F-12
**Rationale**:
- `user-choice`: Present all 5 options equally, require explicit selection (concept, character phases)
- `auto-select`: Select highest probability automatically, no user prompt (prose phase default)
- `auto-recommend`: Present recommendation with alternatives, allow override (music-engine pattern, available for prose override)

### TD-6: Phase Status Updates in Frontmatter
**Choice**: Track VS workflow state in story-state frontmatter using `-sampling` and `-approved` suffixes
**Requirements**: REQ-F-15
**Rationale**: metadata.json already tracks `current_phase`. VS introduces intermediate states:
- `concept-sampling` → `concept-approved`
- `character-sampling` → `character-approved` (per character)
- `prose-sampling` → `prose-approved` (per chapter)
This allows resume functionality to know whether to re-run generation or just selection.

### TD-7: Diversity Dimensions Field
**Choice**: Each VS candidate includes `diversity_dimensions` field listing which creative axes vary
**Requirements**: REQ-F-17, Acceptance Test 8
**Rationale**: The spec requires verifiable diversity - candidates must vary across at least 2 dimensions. Adding an explicit field lets sampling-curator and users see what makes each candidate distinct. This also enables future validation that the generation agent isn't producing surface variations.

### TD-8: Error Handling Strategy
**Choice**: Follow spec error handling requirements exactly (retry once, fallback, preserve)
**Requirements**: REQ-F-25, REQ-F-26, REQ-F-27, REQ-F-28
**Rationale**: The spec defines precise error handling:
- Insufficient candidates: Retry once with explicit instruction, then proceed with available + warn (REQ-F-25)
- Malformed probabilities: Assign equal weights (0.20 each) (REQ-F-26)
- User cancellation: Preserve sample file for resume (REQ-F-27)
- Cleanup failure: Log warning, don't block (REQ-F-28)

## Data Model

### Sample File Schema: concept-samples.md

```yaml
---
title: "[Story Title]"
phase: concept-sampling
story_directory: .story-state/[Story-Title]/
created: YYYY-MM-DD
k: 5
---

# Concept Samples

## Sample 1: [Approach Name]
**Probability: 0.XX**
**Differentiator:** [One sentence on unique direction]
**Diversity Dimensions:** [narrative-voice, structural-approach, emotional-arc, thematic-focus - list 2+]

### Story Concept
[Full concept content matching PLAN.md Story Concept section format]

### Character Summary
[Characters as would appear in PLAN.md]

### Chapter Summary Preview
[First 3-5 chapters to show structural approach]

---
## Sample 2: [Approach Name]
...
```

### Sample File Schema: character-samples-[name].md

```yaml
---
character_name: "[Name]"
role: "[protagonist|antagonist|supporting]"
phase: character-sampling
story_directory: .story-state/[Story-Title]/
created: YYYY-MM-DD
k: 5
---

# Character Samples: [Name]

## Sample 1: [Arc Type]
**Probability: 0.XX**
**Differentiator:** [One sentence on unique interpretation]
**Diversity Dimensions:** [arc-type, voice-style, fear-desire-balance, relationship-dynamics - list 2+]

### Core Traits
- **External Desire**: [...]
- **Internal Need**: [...]
- **Fear**: [...]
- **Distinctive Voice**: [...]

### Physical Description
[...]

### Character Arc
[...]

### Relationships
[...]

---
## Sample 2: [Arc Type]
...
```

### Sample File Schema: chapter-[NN]-samples.md

```yaml
---
chapter_number: NN
chapter_title: "[Title]"
phase: prose-sampling
story_directory: .story-state/[Story-Title]/
created: YYYY-MM-DD
k: 5
target_word_count: "XXXX-YYYY"
---

# Chapter [NN] Samples

## Sample 1: [Approach Name]
**Probability: 0.XX**
**Differentiator:** [One sentence on unique approach]
**Diversity Dimensions:** [scene-construction, pacing-rhythm, dialogue-density, atmospheric-approach - list 2+]
**Word Count:** XXXX

### Chapter Prose
[Full chapter prose]

---
## Sample 2: [Approach Name]
...
```

### Destination File: concept-approved.md

New file storing the selected concept (content extracted from winning sample):

```yaml
---
title: "[Story Title]"
phase: concept-approved
selected_from: concept-samples.md
selected_sample: N
selection_probability: 0.XX
created: YYYY-MM-DD
---

# [Story Title] - Approved Concept

[Full concept content from selected sample]
```

This intermediate file allows PLAN.md generation to proceed with approved content while preserving selection metadata.

## Integration Points

### Modified: concept-developer Agent

**Current Output**: Writes directly to `.story-state/[Story]/PLAN.md`
**New Output**: Writes to `.story-state/[Story]/concept-samples.md`

Changes:
1. Add VS-CoT exploration section before generation
2. Define 4 diversity dimensions (narrative voice, structural approach, emotional arc, thematic focus)
3. Generate 5 distinct concepts, each with probability and differentiator
4. Output to sample file schema instead of PLAN.md directly
5. Do NOT generate quality-rubrics.md or supporting files - that happens after selection

### Modified: character-builder Agent

**Current Output**: Writes directly to `.story-state/[Story]/characters/[role]-[name].md`
**New Output**: Writes to `.story-state/[Story]/character-samples-[name].md`

Changes:
1. Add VS-CoT exploration section before generation
2. Define 4 diversity dimensions (arc type, voice style, fear/desire balance, relationship dynamics)
3. Generate 5 distinct character interpretations, each with probability and differentiator
4. Output to sample file schema

### Modified: prose-writer Agent

**Current Output**: Writes directly to `.story-state/[Story]/chapters/chapter-[NN].md`
**New Output**: Writes to `.story-state/[Story]/chapter-[NN]-samples.md`

Changes:
1. Add VS-CoT exploration section before generation
2. Define 4 diversity dimensions (scene construction, pacing rhythm, dialogue density, atmospheric approach)
3. Generate 5 distinct chapter versions, each with probability and differentiator
4. Output to sample file schema

### New: sampling-curator Agent

**Location**: `story-engine-wyrd/agents/sampling-curator.md`
**Based On**: `music-engine-rowan/agents/sampling-curator.md` (185 lines)

Key adaptations from music-engine version:
1. Add sample type handlers for concept, character, chapter (vs. lyrics, production, cover-art)
2. Add `auto-select` mode (select highest without prompt)
3. Add `show_all_options` override handling for prose phase
4. Add story-specific destination file paths
5. Add phase-status frontmatter updates
6. Add `diversity_dimensions` parsing and display

### Modified: write-story Command

**Current Flow**: Spawn agent → agent writes file → next step
**New Flow**: Spawn agent → agent writes samples → spawn curator → curator handles selection → next step

Changes:
1. After concept-developer: spawn sampling-curator with `selection_mode=user-choice`, wait for selection
2. After selection: spawn concept-developer again (or generate PLAN.md directly from approved concept)
3. After character-builder (each): spawn sampling-curator with `selection_mode=user-choice`
4. After prose-writer (each): spawn sampling-curator with `selection_mode=auto-select`
5. Add metadata.json phase updates for `-sampling` and `-approved` states
6. Add resume logic for interrupted sampling phases

## Error Handling, Performance, Security

### Error Strategy

**Insufficient Candidates (REQ-F-25)**:
```
IF candidates.count < 5:
  retry_with_instruction("Generate exactly 5 distinct candidates")
  IF still < 5:
    WARN user: "Only N candidates generated"
    proceed_with_available()
```

**Malformed Probabilities (REQ-F-26)**:
```
IF probability_parse_fails:
  FOR each candidate:
    candidate.probability = 0.20
  WARN: "Probabilities unparseable, assigned equal weights"
```

**User Cancellation (REQ-F-27)**:
```
IF user_cancels_selection:
  preserve_sample_file()
  update_metadata: { phase: "[type]-sampling", selection_pending: true }
  ALLOW resume_from_selection()
```

**Cleanup Failure (REQ-F-28)**:
```
TRY delete_sample_file()
CATCH:
  LOG warning: "Sample file cleanup failed"
  continue_workflow()  # Don't block
```

### Performance Targets

**REQ-NF-1**: VS generation shall complete within 90 seconds per phase
- Concept: Single generation of 5 concepts (expect 45-60s)
- Character: Single generation of 5 character profiles (expect 30-45s)
- Chapter: Single generation of 5 chapter versions (expect 60-90s depending on length)

Mitigation: If approaching timeout, generate available candidates and proceed with warning.

### Security Measures

- Sample files remain in `.story-state/` directory (no external exposure)
- User-controlled selection prevents auto-acceptance of potentially inappropriate content
- Cleanup removes sample files (no accumulation of rejected content)

## Testing Strategy

### Unit Tests

**Agent Output Validation**:
- Sample file schema compliance (all required fields present)
- Probability sum validation (0.95 ≤ sum ≤ 1.05)
- Diversity dimension count (at least 2 per candidate)
- Content completeness (no placeholder text)

**Curator Logic**:
- Selection mode routing (user-choice vs auto-select)
- Probability parsing (normal, malformed, missing)
- File cleanup (success, failure handling)

### Integration Tests

**End-to-End Workflow**:
1. Concept VS Generation → Selection → PLAN.md creation
2. Character VS Generation → Selection → Character file creation
3. Prose VS Generation → Auto-selection → Chapter file creation
4. Full workflow with all three phases

**Resume Scenarios**:
- Resume from concept-sampling (before selection)
- Resume from character-sampling (mid-character)
- Resume from prose-sampling (mid-chapter)
- Resume from selection cancellation

**Error Recovery**:
- Insufficient candidates handling
- Malformed probability recovery
- Cleanup failure continuation

### Acceptance Test Mapping

| Acceptance Test | Test Coverage |
|-----------------|---------------|
| 1. Concept VS Generation | Integration: concept-developer → curator → files |
| 2. Character VS Generation | Integration: character-builder → curator → files |
| 3. Prose VS Auto-Selection | Integration: prose-writer → curator (auto) → files |
| 4. Prose Override Request | Integration: user-triggered mode switch |
| 5. Quality Floor | Unit: candidate content validation |
| 6. Cleanup Verification | Integration: post-workflow file check |
| 7. Probability Coherence | Unit: sum validation |
| 8. Diversity Verification | Unit: dimension count validation |
| 9. Error Recovery - Insufficient | Unit: retry logic |
| 10. Error Recovery - Malformed | Unit: probability fallback |
| 11. Selection Cancellation | Integration: cancel → resume |

## Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| VS prompting increases generation time beyond 90s limit | Medium | Medium | Set timeout handling, proceed with available candidates |
| All 5 candidates collapse to similar outputs despite VS-CoT | Low | High | Explicit diversity dimension requirements, re-run with "maximize variance" instruction |
| Sample file accumulation if cleanup fails repeatedly | Low | Low | Periodic cleanup check in write-story command |
| User fatigue from 5-option selection per character | Medium | Medium | Clear differentiators, auto-recommend option available |

## Dependencies

### Technical
- Existing story-engine-wyrd agent infrastructure
- Task tool for agent spawning
- AskUserQuestion tool for selection UI
- File tools (Read, Write, Glob) for sample management

### Team
- No external approvals required (plugin-internal change)

## Open Questions

- [ ] Should concept selection create a separate `concept-approved.md` file, or should curator directly populate PLAN.md?
  - **Recommendation**: Create `concept-approved.md` as intermediate, then have a small step to generate full PLAN.md with chapter breakdowns from approved concept
- [ ] Should we support VS disable for experienced users who prefer speed? (Open question from spec)
  - **Recommendation**: Defer to future iteration; keep VS as default for v1

## Requirement Traceability

| Requirement | Plan Element |
|-------------|--------------|
| REQ-F-1 | TD-3: Fixed k=5 |
| REQ-F-2 | Sample file schema: Differentiator field |
| REQ-F-3 | Curator: Probability validation |
| REQ-F-4 | TD-4: Sample file schema |
| REQ-F-5 | concept-developer VS-CoT dimensions |
| REQ-F-6 | character-builder VS-CoT dimensions |
| REQ-F-7 | prose-writer VS-CoT dimensions |
| REQ-F-8 | N/A (suno-formatter not in story-engine) |
| REQ-F-9 | TD-5: user-choice mode for concept/character |
| REQ-F-10 | TD-5: auto-select mode for prose |
| REQ-F-11 | Curator agent definition |
| REQ-F-12 | show_all_options override handling |
| REQ-F-13 | Curator cleanup step |
| REQ-F-14 | Curator destination writing |
| REQ-F-15 | TD-6: Phase status updates |
| REQ-F-16 | TD-2: VS-CoT prompting |
| REQ-F-17 | TD-7: diversity_dimensions field |
| REQ-F-18-21 | Modified agent outputs |
| REQ-F-22-24 | write-story command modifications |
| REQ-F-25-28 | TD-8: Error handling |
| REQ-F-29-31 | Curator edge case handling |
| REQ-NF-1 | Performance targets section |
| REQ-NF-2 | TD-2: VS-CoT quality |
| REQ-NF-3 | Integration: curator validates against story constraints |
| REQ-NF-4 | TD-1: Encapsulation in curator + agents |
| REQ-NF-5 | Sample file: Differentiator field |
