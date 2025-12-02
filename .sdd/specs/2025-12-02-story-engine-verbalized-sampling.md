---
version: 1.0.0
status: Approved
created: 2025-12-02
last_updated: 2025-12-02
authored_by:
  - Ronald Roy <gsdwig@gmail.com>
---

# Story Engine Verbalized Sampling Specification

## Executive Summary

This specification defines the integration of Verbalized Sampling (VS) into the story-engine-wyrd plugin to combat creative mode collapse in story generation. VS is a prompting technique that asks models to verbalize probability distributions over candidate outputs rather than generating single responses, recovering diverse generative capacity from the model's pretraining.

The story-engine-wyrd plugin currently produces single outputs at each phase (concept development, character building, prose writing), resulting in mode collapse to "typical" creative choices. By integrating VS, the system will generate k=5 candidate outputs with probabilities at each phase, presenting options to users during interactive phases (concept, character) and auto-selecting the best candidate during automated phases (prose generation).

This integration follows the pattern established in music-engine-rowan, adapting it for the story generation workflow's three-phase structure and multi-agent architecture.

## User Story

As a creative writer using story-engine-wyrd, I want the system to generate multiple distinct creative options at decision points, so that I can explore different narrative directions instead of accepting the single "most typical" output.

## Stakeholders

- **Primary**: Writers using story-engine-wyrd for creative fiction generation
- **Secondary**: Plugin maintainers responsible for agent orchestration and quality validation

## Success Criteria

1. Concept development produces 5 distinct story concepts with meaningful creative variation (different narrative approaches, tones, character framings)
2. Character building produces 5 distinct character interpretations per character (different arc types, voice styles, relationship dynamics)
3. Prose generation produces 5 chapter variations, auto-selects best, with <5% user override rate indicating good calibration
4. End-to-end workflow completes without requiring manual intervention beyond selection phases
5. Sample files are cleaned up after selection, keeping `.story-state/` directory uncluttered

## Functional Requirements

### Core VS Infrastructure

- **REQ-F-1**: System shall generate k=5 candidate outputs with probability scores (0.XX format) at VS-enabled phases
- **REQ-F-2**: Each candidate shall include a one-sentence differentiator explaining its unique creative direction
- **REQ-F-3**: Probabilities across k candidates shall approximately sum to 1.0
- **REQ-F-4**: System shall output VS candidates to structured sample files (`*-samples.md`) with consistent schema

### Phase-Specific VS Behavior

- **REQ-F-5**: Concept development phase shall generate 5 concept variations exploring different narrative directions (protagonist perspective, emotional arc shape, thematic interpretation, structural approach)
- **REQ-F-6**: Character building phase shall generate 5 character interpretations per character exploring different arc types, voice styles, and relationship dynamics
- **REQ-F-7**: Prose writing phase shall generate 5 chapter variations exploring different scene approaches, pacing strategies, and tonal choices
- **REQ-F-8**: Suno formatting phase (if applicable) shall remain deterministic (no VS) as it is a formatting transformation

### Selection and Curation

- **REQ-F-9**: Concept and character phases shall present all 5 options to user for selection (user-choice mode)
- **REQ-F-10**: Prose generation phase shall auto-select highest probability candidate without user interaction (auto-select mode)
- **REQ-F-11**: Sampling curator agent shall parse sample files, extract candidates and probabilities, and apply appropriate selection mode
- **REQ-F-12**: User shall be able to request "show all options" during auto-select phases to override and manually choose

### File Management

- **REQ-F-13**: Sample files shall be deleted after successful selection (cleanup default)
- **REQ-F-14**: Selected content shall be written to appropriate destination (concept-approved.md, character files, chapter files)
- **REQ-F-15**: Phase status in frontmatter shall be updated after selection (e.g., `concept-sampling` → `concept-approved`)

### VS Prompt Structure

- **REQ-F-16**: VS prompts shall use VS-CoT variant (think through creative dimensions before generating candidates)
- **REQ-F-17**: VS candidates shall demonstrate diversity across at least 2 of the defined dimensions per phase:
  - Concept dimensions: narrative voice, structural approach, emotional arc, thematic focus
  - Character dimensions: arc type, voice style, fear/desire balance, relationship dynamics
  - Prose dimensions: scene construction, pacing rhythm, dialogue density, atmospheric approach

### Agent Modifications

- **REQ-F-18**: Concept-developer agent shall output to `concept-samples.md` instead of directly to PLAN.md
- **REQ-F-19**: Character-builder agent shall output to `character-samples-[name].md` instead of directly to character files
- **REQ-F-20**: Prose-writer agent shall output to `chapter-[NN]-samples.md` instead of directly to chapter files
- **REQ-F-21**: New sampling-curator agent shall be created based on music-engine-rowan pattern

### Orchestration Updates

- **REQ-F-22**: write-story command shall spawn sampling-curator after each VS-enabled agent completes
- **REQ-F-23**: write-story command shall pass selection_mode parameter to curator (user-choice for concept/character, auto-select for prose)
- **REQ-F-24**: Workflow shall not proceed to next phase until selection is complete and sample file cleaned up

### Error Handling

- **REQ-F-25**: If VS generation produces fewer than 5 candidates, system shall retry once with explicit instruction; if retry fails, proceed with available candidates and warn user
- **REQ-F-26**: If probability parsing fails (malformed output), system shall attempt to extract candidates without probabilities and assign equal weights (0.20 each)
- **REQ-F-27**: If user cancels selection during user-choice phases, system shall preserve sample file and allow workflow resume from selection step
- **REQ-F-28**: If sample file cleanup fails, system shall log warning but not block workflow progression

### Edge Cases

- **REQ-F-29**: If all 5 candidates have equal probability (within 0.02 tolerance), auto-select shall choose the first candidate and note in selection log
- **REQ-F-30**: If user requests "show all options" after auto-select has completed, system shall report selection already made and offer to regenerate chapter with user-choice mode
- **REQ-F-31**: If selected content fails validation (quality check), system shall offer next-highest probability candidate as alternative

## Non-Functional Requirements

- **REQ-NF-1** (Performance): VS generation shall complete within 90 seconds per phase for typical story prompts (concept, single character, single chapter)
- **REQ-NF-2** (Quality): All 5 candidates shall pass minimum quality threshold (coherent, relevant, complete) - no "filler" low-quality samples
- **REQ-NF-3** (Consistency): VS candidates shall all respect established story constraints (world rules, character profiles, continuity)
- **REQ-NF-4** (Maintainability): VS logic shall be encapsulated in sampling-curator agent and VS prompt templates, not scattered across agents
- **REQ-NF-5** (Usability): Selection UX shall present candidates with clear differentiators, not requiring users to read full content of all 5

## Explicit Constraints (DO NOT)

- Do NOT apply VS to deterministic formatting phases (suno-formatter equivalent operations)
- Do NOT auto-resolve selection in user-choice phases (concept, character) - always require explicit user input
- Do NOT preserve sample files after selection - clean up to maintain directory hygiene
- Do NOT generate fewer than 5 candidates (k is fixed at 5 for this integration)
- Do NOT modify the existing story-bible-schema.md file structure - VS is an enhancement to the workflow, not a schema change
- Do NOT require users to opt-in to VS - it is the default mode
- Do NOT apply VS to quality-checker or continuity-validator agents (these are validation, not generation)

## Technical Context

- **Existing Stack**: Claude Code plugin architecture (markdown-based agents, commands, skills)
- **Integration Points**:
  - story-engine-wyrd agents (concept-developer, character-builder, prose-writer)
  - write-story command (orchestration)
  - story-engine-reference skill (theory loading)
- **Compatibility Requirements**:
  - System shall integrate with existing story-engine-wyrd orchestration and maintain consistency with music-engine-rowan VS workflow
  - System shall preserve existing three-phase workflow structure (concept → character → prose)
  - System shall continue to use story-engine-reference skill for theory loading
  - System shall follow existing error handling conventions

## Acceptance Tests

1. **Concept VS Generation**: Given a story prompt, concept-developer outputs `concept-samples.md` with 5 distinct concepts, each with probability and differentiator. User selects one, selected concept is written to `concept-approved.md`, samples file is deleted.

2. **Character VS Generation**: Given an approved concept, character-builder outputs `character-samples-[name].md` with 5 character interpretations. User selects one, selected character is written to character file, samples file is deleted.

3. **Prose VS Auto-Selection**: Given character files and PLAN.md, prose-writer outputs `chapter-01-samples.md` with 5 chapter variations. Curator auto-selects highest probability, writes to `chapter-01.md`, samples file is deleted. No user interaction required.

4. **Prose Override Request**: User invokes "show all options" during prose generation. System presents 5 chapter variations for manual selection instead of auto-selecting.

5. **Quality Floor**: All 5 candidates in any sample file pass basic quality checks (minimum word count, structural completeness, no placeholder text).

6. **Cleanup Verification**: After workflow completion, no `*-samples.md` files remain in `.story-state/[Story]/` directory.

7. **Probability Coherence**: Probabilities in sample files sum to between 0.95 and 1.05 (accounting for rounding).

8. **Diversity Verification**: Given a concept prompt, 5 generated concepts each include a `diversity_dimensions` field listing which of the 4 dimensions (narrative voice, structural approach, emotional arc, thematic focus) this candidate varies from the others. At least 2 dimensions shall have variation across the candidate set.

9. **Error Recovery - Insufficient Candidates**: VS generation produces only 3 candidates. System retries once. If still <5, proceeds with 3 candidates and displays warning to user.

10. **Error Recovery - Malformed Probabilities**: Sample file contains candidates but probabilities are unparseable. System assigns 0.20 to each candidate and proceeds with selection.

11. **Selection Cancellation**: User cancels during character selection. Sample file is preserved. User resumes workflow later, and system prompts for selection from preserved samples.

## Open Questions

- [ ] Should there be a user preference to disable VS and use single-output mode for experienced users who prefer speed?
- [ ] Should k=5 be configurable per phase, or fixed globally?

## Out of Scope

- VS for quality-checker and continuity-validator agents (validation, not generation)
- VS for image prompt generation (handled by music-engine-rowan's cover-art-generator)
- Multi-turn VS accumulation (VS-Multi variant) - may be added in future iteration
- User-configurable diversity sliders (may be added in future iteration)
- Sample file archiving as alternative to deletion (cleanup only for v1)

---

**Next Phase**: Once approved, use `/spiral-grove:plan-generation` to create technical implementation plan.
