---
description: Use this skill when the user wants to generate UI mockups, prototype designs, app interface concepts, or visual design explorations. Triggers on phrases like "render prototype mockups", "design my app", "show me UI concepts", "generate interface designs", "mockup my idea", or "visualize my app".
---

# Prototype Renderer

Generate UI mockup variations through iterative exploration and refinement.

## Workflow Overview

Two-phase approach optimizing for both exploration speed and final quality:

1. **Exploration** (flux-schnell @ $0.003/image): Rapid iteration on feel and direction. Generate many variations, user selects what resonates. Text will be garbage but aesthetic direction is evaluable.

2. **Refinement** (nano-banana-pro @ $0.15/image): Polish the selected direction. Analyze what worked in schnell outputs, improve the prompt, generate 2-3 final versions with readable text.

---

## Phase 1: Gather Requirements

Use AskUserQuestion to understand the problem and aesthetic direction. Ask in a single call:

```
Questions:

1. The Problem
   Header: "Problem"
   Question: "What problem does this interface solve for users?"
   Options:
   - "Organize and find information" - Notes, documents, knowledge management
   - "Complete tasks or workflows" - Productivity, project management, tools
   - "Connect with others" - Social, messaging, collaboration
   - "Make decisions from data" - Analytics, dashboards, insights

2. Who It's For
   Header: "Users"
   Question: "Who will use this daily?"
   Options:
   - "Knowledge workers" - Writers, researchers, professionals managing information
   - "Teams collaborating" - Groups working together, need shared context
   - "Busy individuals" - Personal use, quick capture, low friction
   - "Data-focused roles" - Analysts, managers, decision-makers

3. Emotional Tone
   Header: "Tone"
   Question: "What feeling should the interface evoke?"
   Options:
   - "Calm and focused" - Minimal distractions, zen-like, clarity
   - "Warm and inviting" - Friendly, approachable, human
   - "Sharp and efficient" - Professional, dense, powerful
   - "Bold and distinctive" - Memorable, opinionated, stands out

4. Visual Temperature
   Header: "Temperature"
   Question: "What color mood fits the brand?"
   Options:
   - "Warm tones" - Earthy, sunset colors, cozy
   - "Cool tones" - Blues, teals, professional
   - "Neutral/minimal" - Grays, whites, content-focused
   - "Vibrant/colorful" - Energetic, playful, saturated
```

---

## Phase 2: Exploration (flux-schnell)

### Build Initial Prompts

Construct prompts that describe the **problem** and **aesthetic**, not the layout. Let the model interpret.

**Template:**
```
UI design for [problem description], [who it's for], [emotional tone] aesthetic, [visual temperature], [negative constraints], desktop application
```

**Aesthetic vocabulary from reference:** Use `@prototype-renderer/reference/aesthetic-vocabulary.md` to translate user selections into evocative prompt language.

**Example prompt construction:**

User selected: Organize/find information, Knowledge workers, Warm and inviting, Warm tones

```
UI design for a personal knowledge management app where users capture ideas and find connections between their notes, designed for writers and researchers who live in their notes, warm and inviting aesthetic with soft gradients and gentle earthy accents, approachable and human, not clinical or corporate, desktop application
```

### Generate Exploration Batch

Generate 4-6 variations **sequentially** (one at a time, waiting for each to complete before starting the next). The Replicate API does not support parallel requests.

```python
base_prompt = "[problem] + [users] + [core aesthetic]"

variations = [
    base_prompt + ", soft ambient lighting, cream and warm gray palette",
    base_prompt + ", subtle texture, paper-like warmth, organic shapes",
    base_prompt + ", friendly illustrations, rounded corners, gentle shadows",
    base_prompt + ", earthy gradient background, natural color accents",
    base_prompt + ", cozy workspace feel, warm wood tones, soft focus",
    base_prompt + ", sunrise color palette, optimistic and fresh"
]
```

Use flux-schnell for all exploration:
```
mcp__plugin_art-gen-mcp_art-gen__generate_image_replicate
model: "black-forest-labs/flux-schnell"
prompt: [variation prompt]
output_file_name: "explore-[number]-[brief-descriptor].png"
parameters: {"aspect_ratio": "16:9"}
```

### Present and Select

After generation:
1. Show all images to user
2. Ask which 1-2 resonate most (or what elements from different ones they like)
3. Note what's working: color palette? layout approach? specific elements?

If user wants more exploration:
- Generate another batch with adjusted aesthetic direction
- Iterate until user has a clear favorite or direction

---

## Phase 3: Refinement (nano-banana-pro)

### Analyze Selected Images

Read the user's selected schnell image(s). You have context from building the prompts. Identify:

- What aesthetic elements are working (colors, mood, density)
- What layout approach the model chose
- Any specific UI elements that should be preserved
- What was in the prompt that led to this result

### Refine the Prompt

Improve the prompt for nano-banana by:

1. **Keep** what worked from the exploration prompt
2. **Add specificity** for elements that should be preserved
3. **Strengthen** the aesthetic language based on what resonated
4. **Maintain looseness** on layout - don't over-specify

**Example refinement:**

Original exploration prompt:
```
UI design for a personal knowledge management app... warm and inviting aesthetic with soft gradients...
```

Refined for nano-banana:
```
UI design for a personal knowledge management app where users capture ideas and find connections between their notes, designed for writers and researchers, warm and inviting aesthetic with soft peach and cream gradients, gentle terracotta accents, friendly AI assistant presence with conversational interface, approachable and human with subtle playful touches, not clinical or corporate, desktop application with generous whitespace
```

### Generate Final Versions

Generate 2-3 final versions **sequentially** with nano-banana-pro (one at a time, same constraint as exploration):

```
mcp__plugin_art-gen-mcp_art-gen__generate_image_replicate
model: "google/nano-banana-pro"
prompt: [refined prompt]
output_file_name: "final-[number]-[brief-descriptor].png"
parameters: {"aspect_ratio": "16:9"}
```

For the 2-3 finals, vary one dimension slightly:
- Same prompt, different aspect ratio (mobile vs desktop)
- Same prompt with minor aesthetic variation (light vs dark mode)
- Same prompt emphasizing different feature (AI chat vs note organization)

### Present Results

Deliver finals with:
1. The refined prompt used (user may want to iterate further)
2. What aesthetic elements carried through from exploration
3. The image files

---

## Cost Summary

Typical session:
- Exploration: 20-30 schnell images @ $0.003 = $0.06-0.09
- Refinement: 2-3 banana images @ $0.15 = $0.30-0.45
- **Total: ~$0.40-0.55**

The bulk of cost goes to final usable outputs, not exploration.

---

## Notes

- **Generate images one at a time.** The Replicate API (via art-gen-mcp) does not support parallel requests. Call `generate_image_replicate` once, wait for it to complete, then call the next. Never batch multiple generation calls in a single message.
- **Don't over-specify layout** - "sidebar navigation with three panels" constrains creativity. Describe the problem and let the model interpret.
- **Aesthetic vocabulary matters** - "modern" is meaningless. "Warm and inviting with soft gradients, not clinical or corporate" gives direction.
- **Schnell text is garbage** - That's fine for exploration. You're evaluating feel, not fidelity.
- **Claude bridges the gap** - You have full context from prompt building. Use that to analyze schnell outputs and improve for banana.
