# Aesthetic Vocabulary Reference

Translate user selections into evocative prompt language. The goal is to give the model **direction without constraint**.

---

## Emotional Tone → Prompt Language

### Calm and Focused
```
zen-like clarity, minimal distractions, breathing room, quiet confidence,
uncluttered, serene, contemplative space, nothing competing for attention,
restful to look at, meditative quality
```

**Negative constraints:** not busy, not cluttered, not overwhelming, no visual noise

**Example:** "zen-like interface with breathing room and quiet confidence, nothing competing for attention, not cluttered or busy"

### Warm and Inviting
```
friendly and approachable, soft and human, gentle presence, welcoming,
cozy without being childish, comfortable like a favorite workspace,
personal not corporate, feels like it was made by humans for humans
```

**Negative constraints:** not clinical, not corporate, not sterile, not cold

**Example:** "warm and inviting aesthetic, friendly and approachable, feels like it was made by humans for humans, not clinical or corporate"

### Sharp and Efficient
```
dense and powerful, information-rich, professional tool, respects user expertise,
no hand-holding, efficient use of space, serious capability,
built for people who know what they're doing
```

**Negative constraints:** not dumbed down, not oversimplified, not toy-like

**Example:** "sharp and efficient interface for power users, information-dense, professional tool aesthetic, not dumbed down or oversimplified"

### Bold and Distinctive
```
memorable and opinionated, stands out from the crowd, confident design choices,
not afraid to be different, personality in every pixel,
recognizable at a glance, design as differentiator
```

**Negative constraints:** not generic, not safe, not another clone

**Example:** "bold and distinctive design that stands out, confident and opinionated, not generic or playing it safe"

---

## Visual Temperature → Prompt Language

### Warm Tones
```
earthy palette, sunset colors, terracotta and cream, amber accents,
soft peach and warm gray, cozy autumn feeling, golden hour lighting,
warm wood tones, natural and organic colors
```

**Color words:** peach, cream, terracotta, amber, honey, rust, warm gray, sage, olive, sand

**Example:** "warm earthy palette with soft peach and cream, gentle terracotta accents, golden hour feeling"

### Cool Tones
```
professional blues, calm teals, slate and silver, crisp and clean,
ocean-inspired, clear sky palette, ice and steel,
trust-building colors, corporate but not boring
```

**Color words:** slate, teal, navy, ice blue, silver, cool gray, mint, arctic

**Example:** "cool professional palette with slate and teal, crisp and clean, calm and trustworthy"

### Neutral/Minimal
```
content-first, interface disappears, white space as design element,
monochromatic sophistication, gray scale with purpose,
the content is the color, editorial restraint
```

**Color words:** white, off-white, warm gray, cool gray, charcoal, black

**Example:** "neutral minimal palette where content provides the color, generous white space, interface disappears into the background"

### Vibrant/Colorful
```
energetic and playful, saturated accents, color as personality,
joyful palette, confident color choices, not afraid of brightness,
makes you smile, memorable through color
```

**Color words:** electric, saturated, bright, vivid, punchy, bold

**Example:** "vibrant colorful interface with energetic saturated accents, playful and joyful, confident color as personality"

---

## User Type → Contextual Language

### Knowledge Workers
```
designed for writers and researchers, for people who live in their notes,
handles complexity without adding to it, grows with your thinking,
respects the craft of knowledge work
```

### Teams Collaborating
```
designed for groups working together, shared context matters,
presence of others feels natural, collaboration without friction,
we're in this together
```

### Busy Individuals
```
designed for quick capture and low friction, respects your time,
gets out of your way, works at the speed of thought,
no learning curve, just works
```

### Data-Focused Roles
```
designed for analysts and decision-makers, surfaces what matters,
patterns emerge naturally, data tells its story,
insight-first design
```

---

## Exploration Variation Modifiers

Use these to generate diverse exploration batches from the same base prompt:

### Lighting/Atmosphere
- "soft ambient lighting"
- "bright and airy"
- "focused spotlight on content"
- "diffused natural light"
- "golden hour warmth"

### Texture/Material
- "subtle paper texture"
- "smooth glass-like surfaces"
- "soft fabric feeling"
- "natural material warmth"
- "clean digital precision"

### Shape Language
- "organic flowing shapes"
- "crisp geometric forms"
- "rounded friendly corners"
- "sharp precise edges"
- "mixed organic and geometric"

### Density/Space
- "generous breathing room"
- "cozy compact layout"
- "editorial white space"
- "information-rich density"
- "progressive disclosure"

### Personality Touches
- "friendly illustrated elements"
- "subtle playful details"
- "serious professional restraint"
- "whimsical unexpected touches"
- "confident minimal presence"

---

## Anti-Patterns (What NOT to Put in Prompts)

### Layout Specifications
❌ "sidebar navigation with three columns"
❌ "top navigation bar with dropdown menus"
❌ "card grid layout with 4 cards per row"

These constrain creativity. Describe the problem, not the solution.

### Generic Descriptors
❌ "modern"
❌ "clean"
❌ "professional"
❌ "sleek"
❌ "intuitive"

These mean nothing. Use specific evocative language.

### Technical UI Terms
❌ "hamburger menu"
❌ "hero section"
❌ "call-to-action button"
❌ "above the fold"

Let the model interpret how to solve the problem, not which patterns to use.

---

## Prompt Construction Formula

```
UI design for [problem in user's words],
designed for [user type with context],
[emotional tone] aesthetic with [specific feeling words],
[visual temperature] with [specific color/material language],
[negative constraints - what it's NOT],
[platform]
```

**Example:**
```
UI design for a personal knowledge app where ideas connect and resurface when relevant,
designed for researchers who think in webs not lists,
calm and focused aesthetic with zen-like clarity and breathing room,
warm neutral palette with cream and soft gray and occasional amber accents,
not clinical or corporate or cluttered,
desktop application
```
