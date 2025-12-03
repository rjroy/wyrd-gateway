# Verbalized Sampling Integration Plan for Music Engine Rowan

> Integrating distribution-level prompting to unlock creative diversity in the songwriting workflow

---

## Executive Summary

This plan integrates Verbalized Sampling (VS) into the music-engine-rowan plugin to combat mode collapse in creative song generation. The core insight: when asked for a single creative output, LLMs collapse to stereotypical modes. When asked for distributions with probabilities, they recover diverse generative capacity.

**Key Changes:**
1. Sub-agents generate k candidates with probabilities (VS-CoT approach)
2. Results saved to structured sampling files
3. New `sampling-curator` agent handles selection/filtering
4. User can choose from candidates or request more diversity

---

## Current Architecture Analysis

### Existing Flow
```
Phase 1: Concept Development (main agent)
    ↓ Single concept
Phase 2: Song Execution
    ├── lyric-writer       → Single lyrics
    ├── production-designer → Single production spec
    └── suno-formatter      → Single formatted output
    ↓
Optional: cover-art-generator → Single image
```

### Problem Points
- Each agent produces **one output** → mode collapse to "typical" creative choices
- No exploration of alternative directions
- User sees only the modal response, not the possibility space
- Iteration requires complete re-runs with different prompts

---

## Proposed VS-Enhanced Architecture

### New Flow
```
Phase 1: VS-Concept Development (main agent)
    ↓ k=5 concept samples → concept-samples.md
    ↓ User selection or curator filtering
    ↓ Selected concept → concept-approved.md

Phase 2: VS-Song Execution
    ├── vs-lyric-writer         → lyrics-samples.md (k=5)
    │   ↓ curator/user selection
    ├── vs-production-designer  → production-samples.md (k=5)
    │   ↓ curator/user selection
    └── suno-formatter          → Final formatted output (deterministic)

Phase 3 (Optional): Cover Art
    └── vs-cover-art-generator  → cover-art-samples.md (k=3)
        ↓ curator/user selection
```

### New File Structure
```
song-[title]-[YYYYMMDD]/
├── concept-samples.md        # VS output: k concept variations
├── concept-approved.md       # Selected/curated concept
├── lyrics-samples.md         # VS output: k lyrical approaches
├── lyrics-selected.md        # Selected lyrics (or inline in final)
├── production-samples.md     # VS output: k production directions
├── production-selected.md    # Selected production (or inline)
├── song-final.md            # Combined final output for Suno
└── cover-art-samples.md     # VS output: k visual directions (optional)
```

---

## VS Configuration for Music Engine

### Recommended Parameters by Stage

| Stage | k | Variant | Threshold | Rationale |
|-------|---|---------|-----------|-----------|
| Concept Development | 5 | VS-CoT | 1.0 | Explore narrative/character directions |
| Lyric Writing | 5 | VS-CoT | 1.0 | Vary craft approach, emotional emphasis |
| Production Design | 5 | VS-Standard | 1.0 | Genre combinations, atmospheric approaches |
| Cover Art Prompts | 3 | VS-Standard | 0.5 | Visual interpretations |

### Diversity Dimensions by Stage

**Concept Development:**
- Character perspective/voice
- Emotional arc shape
- Narrative structure (linear, fragmented, cyclical)
- Theme interpretation depth
- Cultural/aesthetic blend

**Lyric Writing:**
- Craft method (Classical Poetic vs Natural Speech)
- Rhyme scheme density
- Metaphor approach (concrete vs abstract)
- Echo system strategy
- Line length and rhythm

**Production Design:**
- Primary genre selection
- Tempo energy level
- Instrumentation palette
- Atmospheric progression
- Build/drop dynamics

---

## New Agent: sampling-curator

### Purpose
Reviews sampling files, applies selection logic, presents options to user, and consolidates final selections. Acts as the bridge between VS generation and final output.

### Agent Definition

```yaml
name: sampling-curator
description: >
  Reviews verbalized sampling outputs and helps select the best candidate(s).
  Use after any VS-enhanced agent produces a samples file. Can filter by
  probability threshold, present ranked options, or let user choose.
tools: Read, Edit, Write, Glob, AskUserQuestion
model: inherit
```

### Selection Modes

1. **Probability-weighted** (default): Higher probability = shown first
2. **Diversity-first**: Order by uniqueness from other samples
3. **User-choice**: Present all k options with summaries for user selection
4. **Threshold-filter**: Only show samples above/below probability threshold
5. **Auto-select**: Pick highest probability (for automated pipelines)

### Curator Workflow

```
1. Read samples file
2. Parse k candidates with probabilities
3. Apply selection mode:
   - user-choice: Present options, await selection
   - probability-weighted: Rank and recommend top 1-2
   - diversity-first: Rank by uniqueness
   - threshold-filter: Filter then present
4. Write selected content to appropriate file
5. Update phase in frontmatter
```

---

## Modified Agent Specifications

### vs-lyric-writer (Modified from lyric-writer)

**Key Changes:**
- Generate k=5 lyrical approaches instead of 1
- Each approach explores different dimensions (craft method, tone, structure)
- Output to `lyrics-samples.md` instead of editing song file directly
- Include probability and rationale for each sample

**VS Prompt Template:**
```
Consider multiple approaches to crafting these lyrics:
- Classical Poetic vs Natural Speech method
- Different rhyme densities and schemes
- Varying emotional emphasis points
- Alternative structural choices

Generate 5 distinct lyrical approaches with their probabilities.

For each approach, provide:
1. The complete lyrics with structure headers
2. Craft notes (method, echo system, key decisions)
3. Probability (0.XX) reflecting fit to concept
4. One-sentence rationale

Probabilities should sum to approximately 1.0.
```

### vs-production-designer (Modified from production-designer)

**Key Changes:**
- Generate k=5 production approaches instead of 1
- Explore different genre combinations, tempos, atmospheric arcs
- Output to `production-samples.md`
- Include probability and rationale

**VS Prompt Template:**
```
Consider multiple production directions for this song:
- Different primary genre choices
- Varying tempo/energy profiles
- Alternative instrumentation palettes
- Different atmospheric progression strategies

Generate 5 distinct production designs with their probabilities.

For each approach, provide:
1. Style specification (genre, BPM, instrumentation)
2. Atmospheric timeline
3. Excluded elements
4. Probability (0.XX) reflecting fit to lyrics and concept
5. One-sentence rationale

Probabilities should sum to approximately 1.0.
```

### Concept Development (Phase 1 Enhancement)

**Key Changes:**
- Main agent generates k=5 concept variations
- Output to `concept-samples.md`
- User selects before proceeding to Phase 2

**VS Prompt Template:**
```
Consider multiple narrative and character directions:
- Different protagonist perspectives
- Varying emotional arc shapes
- Alternative theme interpretations
- Different cultural/aesthetic blends

Generate 5 distinct concept outlines with their probabilities.

For each concept, provide:
1. Character foundation
2. Emotional journey
3. Musical strategy
4. Key story beats
5. Probability (0.XX) reflecting fit to user's intent
6. One-sentence differentiator

Probabilities should sum to approximately 1.0.
```

---

## Sample File Formats

### concept-samples.md
```markdown
---
title: "Working Title"
phase: concept-sampling
theme: theme-name
lens: lens-name | none
created: YYYY-MM-DD
k: 5
---

# Concept Samples

## Sample 1
**Probability: 0.35**
**Differentiator:** First-person intimate confession

### Character
[Character details]

### Emotional Arc
[Arc details]

### Musical Strategy
[Strategy details]

### Story Beats
[Beat list]

---

## Sample 2
**Probability: 0.25**
**Differentiator:** Third-person epic narrative
[...]
```

### lyrics-samples.md
```markdown
---
song: "Working Title"
phase: lyrics-sampling
concept_file: concept-approved.md
created: YYYY-MM-DD
k: 5
---

# Lyric Samples

## Sample 1: Classical Poetic Approach
**Probability: 0.30**
**Craft Method:** Classical Poetic with ABAB rhyme scheme
**Rationale:** Formal structure mirrors the ritual nature of the theme

### Lyrics
[Structure headers and lyrics]

### Craft Notes
[Detailed notes]

---

## Sample 2: Natural Speech Approach
**Probability: 0.25**
**Craft Method:** Natural Speech with conversational flow
**Rationale:** Authentic voice captures character's working-class roots
[...]
```

---

## Selection UX Patterns

### User-Choice Mode (Recommended Default)

```
I've generated 5 lyrical approaches for "Memory's Edge":

1. **Classical Poetic** (30% fit)
   ABAB rhyme scheme, formal meter, echoing Telveran's ritual language

2. **Natural Speech** (25% fit)
   Conversational flow, authentic voice, grounded imagery

3. **Hybrid Approach** (20% fit)
   Classical choruses with natural verses, bridging tradition and immediacy

4. **Sparse/Minimal** (15% fit)
   Few words, heavy on breath and space, atmospheric focus

5. **Dense/Layered** (10% fit)
   Multiple voices, interwoven narratives, complex structure

Which approach resonates with your vision? (Enter 1-5, or 'more' for additional samples)
```

### Threshold-Filter Mode

```
Showing lyrics samples with probability > 0.20:

1. Classical Poetic (30%)
2. Natural Speech (25%)
3. Hybrid Approach (20%)

3 samples filtered out (below threshold). Use 'show all' to see them.
```

---

## Implementation Phases

### Phase A: Core Infrastructure (Implement First)
1. Create `sampling-curator` agent
2. Define sampling file schemas
3. Create VS prompt templates
4. Update directory structure handling

### Phase B: VS-Enhanced Agents
1. Modify `lyric-writer` → `vs-lyric-writer`
2. Modify `production-designer` → `vs-production-designer`
3. Enhance concept development in `write-lyrics` command
4. Optional: Enhance `cover-art-generator`

### Phase C: Workflow Integration
1. Update `write-lyrics` command to orchestrate VS flow
2. Implement selection UX patterns
3. Add diversity controls (threshold, k adjustment)
4. Handle revision flow with samples

### Phase D: Quality & Iteration
1. Add quality scoring to samples
2. Implement VS-Multi for maximum diversity mode
3. A/B test diversity improvements
4. Document best practices

---

## Workflow Decision Points

### When to Use VS vs Direct

| Scenario | Approach | Rationale |
|----------|----------|-----------|
| Exploratory session | VS (k=5+) | User wants to see possibilities |
| Quick iteration | Direct | User has clear vision, just needs execution |
| First song in theme | VS (k=7+) | Establish theme's range |
| Familiar territory | Direct or VS (k=3) | Efficiency, light exploration |
| Brainstorming | VS-Multi | Maximum diversity |

### User Controls

```yaml
user_controls:
  diversity_mode:
    options: [focused, balanced, exploratory, maximum]
    mapping:
      focused:     { k: 3, threshold: 0.3 }
      balanced:    { k: 5, threshold: 0.2 }  # default
      exploratory: { k: 7, threshold: 0.1 }
      maximum:     { k: 10, variant: "VS-Multi", turns: 2 }
```

---

## Quality Preservation

### VS Quality Safeguards

1. **Minimum quality floor**: All samples must pass basic quality checks
2. **Coherence validation**: Each sample internally consistent
3. **Concept alignment**: Samples scored against approved concept
4. **Technical correctness**: Suno formatting rules applied to all

### Preventing Low-Quality Tails

- Low-probability samples (< 0.10) are kept for diversity but flagged
- Curator can filter by threshold if quality concerns arise
- "Experimental" tag for samples below 0.15 probability

---

## Metrics & Iteration

### Success Metrics

**Diversity:**
- Semantic diversity score across samples
- Unique creative choices per dimension
- User exploration depth (how many samples viewed)

**Quality:**
- Selected sample probability (higher = system well-calibrated)
- User satisfaction with final output
- Revision rate (lower = better initial options)

**Efficiency:**
- Samples generated per selection
- Time to final output
- Token cost per song

### Feedback Loop

```
Generate samples → User selects → Track selection patterns →
Adjust VS parameters → Improve calibration → Better samples
```

---

## Open Questions for User

1. **Default mode**: Should VS be default, or opt-in per session?
2. **k values**: 5 feels right for creative diversity—too many? Too few?
3. **Curator behavior**: Automatic recommendation vs. always ask user?
4. **Cover art**: VS for image prompts or just the generation?
5. **Sample persistence**: Keep all samples forever or clean up after selection?

---

## Next Steps

1. Review this plan and provide feedback
2. Decide on open questions above
3. Implement Phase A (core infrastructure)
4. Test with one agent (vs-lyric-writer) before expanding
5. Iterate based on actual creative results

---

*Document Version: 1.0*
*Based on: Verbalized Sampling research (Zhang et al., 2025)*
*For: music-engine-rowan creative diversity enhancement*
