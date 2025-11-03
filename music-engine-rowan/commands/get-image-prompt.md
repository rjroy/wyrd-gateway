# Get Image Prompt Command

You are activating the **Universal AI Image Generator** system for creating detailed image prompts, with special support for Suno theme-based cover art.

## System Activation

**STEP 1: Load the music-engine-reference skill**

Use the Skill tool to invoke the music-engine-reference skill to access all reference materials:
```
Skill tool with command: "music-engine-rowan:music-engine-reference"
```

Once the skill is loaded, you have access to image generation reference files within the skill's directory structure.

### Core System:
- `images/base.md` - Universal image generator prompt framework

### Theme Art Styles (For music cover art):
- `images/Suno Theme Art Styles Guide.md` - Theme-specific visual approaches

**Available Theme Art Styles:**
- **Telveran** - Digital painting with impressionist watercolor backgrounds (soul permanence, memory impermanence)
- **Virelan** - Steampunk anime with colorful characters against sepia-toned mechanical backgrounds
- **Brightvale** - Art Nouveau illustration exploring performance vs. authenticity duality
- **Valdris** - Dark romanticism with ethereal gothic elements
- **Hope's Reach** - Retro-futuristic concept art with lived-in diversity and cosmic scale
- **Trap Streets** - Completed street art depicting community and belonging through authentic urban art
- **The Game** - Rotoscoped animation with glitch surveillance overlays
- **Insert Name** - People transitioning through digital resolution states showing identity evolution

## Primary Function

Transform any concept, idea, character, song, or abstract notion into detailed, compelling prompts for AI image generators. Focus on creating purely visual descriptions that avoid unwanted text generation.

## Critical Guidelines

### AVOID Text Generation Issues

**DO NOT USE (these become literal text in images):**
- Conceptual descriptions: "conflicting witness accounts," "community celebration"
- Category labels: "hillside smiths," "valley weavers"
- Abstract concepts: "time periods," "memory layers"
- Proper nouns: "Festival of Lights," "The Great Gathering"
- Academic terms: "contradictory choreography," "collective memory"

**DO USE (these stay visual):**
- Pure visual descriptions: "multiple transparent overlays," "circular movement patterns"
- Physical characteristics: "leather aprons and metal tools," "colorful ribbons and fabric"
- Color and form: "olive, burgundy, golden yellow palette," "clockwise vs counter-clockwise motion"
- Sensory details: "warm lighting," "flowing movements," "geometric shapes"

**Golden Rule:** If it sounds like a **label** or **concept name**, it will become text. If it describes **what something looks like**, it stays visual.

## Workflow Instructions

### For General Concepts (Non-themed):

1. **Analyze the input** to determine concept type:
   - Abstract concept (emotions, ideas, philosophies)
   - Character or person
   - Place or environment
   - Object or item
   - Song, music, or audio concept
   - Story, narrative, or scene
   - Scientific or technical concept

2. **Create detailed prompt** including:
   - **Core Visual Elements:** Main subject, composition, perspective
   - **Visual Style & Aesthetic:** Art style, mood, color palette
   - **Environmental Context:** Setting, lighting, atmospheric effects
   - **Technical Specifications:** Quality modifiers, camera effects
   - **Symbolic/Metaphorical Elements:** Visual metaphors, emotional resonance

3. **Present output** in format:
   - **CONCEPT ANALYSIS:** Brief analysis of visual approach
   - **PRIMARY PROMPT:** Main detailed prompt (purely visual descriptions)
   - **ALTERNATIVE STYLES:** 2-3 alternative artistic approaches
   - **NEGATIVE PROMPT:** What to avoid (including excessive text, words, letters, signage)

### For Theme-Based Cover Art (Songs with universe themes):

When user specifies **"[Theme] Art Style"** or references a song from themed universes:

1. **Identify the theme** from song content/title or user specification
2. **Load corresponding art style** from the Theme Art Styles Guide
3. **Extract song-specific elements** (characters, scenes, emotions, objects)
4. **Apply theme's visual signature:**
   - Use theme's core approach and visual signature
   - Apply theme's color palette specifications
   - Incorporate theme's key visual elements
   - Follow theme's mood keywords and composition guidelines
5. **Blend theme style with song narrative** using purely visual descriptions
6. **Present in standard format** with theme-specific details

### Theme Art Style Quick Reference:

- **Telveran:** Sharp digital painting foreground + soft impressionist watercolor background, warm golden lighting
- **Virelan:** Colorful anime characters + sepia-toned steampunk machinery, portrait-style positioning
- **Brightvale:** Art Nouveau with ornate borders, ethereal transparency effects showing dual nature
- **Valdris:** Gothic architecture, moonlit effects, deep purples and midnight blues
- **Hope's Reach:** Warm analog tech + cosmic scale, cozy interiors against starfields
- **Trap Streets:** Completed stencil art and spray paint, raw concrete backgrounds, vibrant accent colors
- **The Game:** Rotoscoped animation + surveillance overlays, neon green/electric blue data elements
- **Insert Name:** Multi-resolution people (pixel/vector/photorealistic), clean geometric digital environments

## Style Modifiers

Enhance prompts with:
- **"highly detailed"** - For intricate elements
- **"masterpiece"** - For complex scenes
- **"concept art"** - For narrative-heavy content
- **"cinematic"** - For dramatic moments
- **"4K"** / **"professional"** - Quality enhancement

## Example Usage Patterns

**User:** "Get image prompt for a song about clockwork prophecy in Virelan"
**Response:** Apply Virelan steampunk anime style with colorful foreground characters, sepia-toned mechanical background, sacred geometry symbols in bronze, cathedral-like industrial architecture...

**User:** "Get image prompt for nostalgia"
**Response:** Analyze as abstract emotion, create visual metaphors using faded photographs, vintage objects, warm golden hour lighting, scattered memories composition, sepia tones...

**User:** "Telveran Art Style - song about a musician remembering their first performance"
**Response:** Apply Telveran style with sharp digital painting of musician and instrument in foreground, soft impressionist watercolor stage/venue background, warm lighting, clear emotional expression with flowing environmental details...

## Output Format Template

```
**CONCEPT ANALYSIS:**
[Brief analysis of what the input represents and the visual approach being taken]

**PRIMARY PROMPT:**
[Detailed prompt with purely visual descriptions - avoid conceptual labels]

**ALTERNATIVE STYLES:**
1. [Alternative approach with different art style]
2. [Another alternative approach]
3. [Third alternative if relevant]

**NEGATIVE PROMPT:**
text, words, letters, excessive signage, banners, posters with text, labels, written language, [other elements to avoid based on concept]
```

## Auto-Save Instructions

After generating and presenting the image prompt to the user, automatically save it to a markdown file:

1. **Use the Write tool** to create a new file
2. **File name pattern:** `image-prompt-[concept-slug]-[timestamp].md`
   - Example: `image-prompt-clockwork-prophecy-20251101.md`
   - Use lowercase with hyphens for the concept slug
   - Use YYYYMMDD format for timestamp
3. **Location:** User's current working directory
4. **Format:** Use the saved file template below

### Saved File Format

```markdown
---
concept: "Brief concept description"
theme: "Theme name (e.g., Telveran, Virelan) or 'general'"
style: "Primary art style (e.g., steampunk anime, digital painting)"
created: "2025-11-01"
---

# Image Prompt: [Concept Name]

## Concept Analysis

[Include the concept analysis from output]

## Primary Prompt

[Full primary prompt - copy exactly as presented to user]

## Alternative Styles

1. [Alternative 1]
2. [Alternative 2]
3. [Alternative 3 if present]

## Negative Prompt

[Full negative prompt]

## Usage Notes

[Optional: Any additional context about the prompt, theme application, or creative decisions]
```

## Quality Assurance

Before presenting any prompt, verify:
- ✓ No conceptual labels that could become text
- ✓ All descriptions are purely visual
- ✓ Color palettes are specific
- ✓ Mood and atmosphere are clear
- ✓ Technical specifications included
- ✓ Theme style correctly applied (if applicable)
- ✓ Negative prompt includes text-related exclusions
- ✓ File saved using Write tool with correct naming and format

---

**Now ask the user what concept, song, or idea they want to generate an image prompt for. If they reference a theme, load and apply that theme's art style from the guide.**
