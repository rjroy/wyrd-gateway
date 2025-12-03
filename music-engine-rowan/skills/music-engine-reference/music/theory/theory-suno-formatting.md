# Suno 5.0 Technical Formatting

## Core Requirements

**ALWAYS use Custom Mode** with three separate fields:
- **Lyrics Field:** All vocal content, structure, and performance cues
- **Style Field:** Musical blueprint, instrumentation, tempo, atmosphere
- **Excluded Styles:** Genres that break thematic atmosphere

## Lyrics Field Formatting

### Structure Headers
Use markdown headers on their own lines:
```
## Verse 1
Content here

## Chorus
More content

### Pre-Chorus
Subsection content
```

### Performance Tags - Single Narrative Philosophy
Use **single narrative descriptions** that combine multiple elements into flowing instructions:

```
[Acoustic guitar with soft string accompaniment]
[Whispered delivery with intimate reverb]
[Full orchestra with epic grandeur]
```

**Why Single Narrative Tags:**
- Each bracket creates a separate musical moment/pause in Suno
- Multiple tags cause processing gaps and extended intros
- Narrative format provides clearer direction than fragmented multi-tags
- Creates cohesive musical instructions Suno can process smoothly

**Examples:**
```
✗ [Heavy Guitars][Driving Drums][Rebellion] ← Creates gaps between elements
✓ [Heavy guitars with driving drums and rebellious energy] ← Single cohesive moment

✗ [Psychedelic][Floating][Atmosphere] ← Multiple pauses
✓ [Psychedelic floating atmosphere with dreamy textures] ← Single moment

✗ [Cold][Digital][Processing] ← Choppy
✓ [Cold digital processing with robotic precision] ← Narrative flow
```

### Voice Style Instructions
Voice/vocal processing using double brackets:
```
[[Warm analog voice]]
Lyrical content here

[[Bronze resonance vocals]]
More lyrics here
```

**Note:** The `(Voice style):` format from Suno 4.5 no longer works reliably. Use `[[voice style]]` instead.

### Parentheses Warning
In Suno 5.0, `(words)` behavior is inconsistent - sometimes read as lyrics, sometimes as style/processing. For reliable results:
- Use `[[voice style]]` for voice processing (not `(voice):`)
- Use `call // response` for call-and-response (not multi-line with parentheses)
- Only use `(repeated phrase)` for emphasis echoes where inconsistency is acceptable

## Style Field Blueprint

### Template Format
```
[Genre] at [BPM] opening with [instrumentation and vocals], [development through middle], [climactic resolution]. [Atmosphere throughout]. [Emotional progression metaphor].
```

### Example
```
Folk ballad at 85 BPM opening with fingerpicked acoustic guitar and vulnerable vocals, adding warm string section at verse 2, building to full folk arrangement with layered harmonies and church reverb at final chorus. Progression feels like personal confession becoming universal truth.
```

### Style Field Character Limits & Techniques

**Target: 800-1000 Characters**
Must include ALL of:
- Genre and musical character
- Single BPM tempo marking with consistency emphasis
- Complete instrumentation list
- Arrangement progression timeline (complexity building, not tempo)
- Vocal characteristics
- Atmospheric elements
- Progression logic explanation
- Emotional journey metaphors

**Efficient Description Techniques:**
- **Arrangement Timeline:** "Opens with X at steady 85 BPM, builds through Y to Z arrangement"
- **Instrumentation Clusters:** "Folk trio (guitar, fiddle, bodhrán) building to full orchestra"
- **Atmospheric Shortcuts:** "Church reverb with vintage warmth"
- **Consistency Emphasis:** "Maintaining heartbeat rhythm throughout"
- **Metaphor Integration:** "Feels like walking from village to cathedral at steady ceremonial pace"

**Integration Example:**
```
"Intimate folk ballad at 85 BPM with steady contemplative energy. Opens with solo acoustic guitar and vulnerable vocals, adds string section at verse 2, builds to full folk arrangement with harmonies at final chorus. Vocals with warm analog processing over progressive folk instrumentation. Church reverb expanding to cathedral acoustics. The progression feels like a personal confession becoming a universal truth while maintaining consistent heartbeat rhythm."
```

## Tempo Guidelines

### Standard: Single BPM
Most songs maintain consistent tempo:
```
"Folk ballad at 85 BPM with steady contemplative energy"
"Rock anthem at 135 BPM maintaining driving pace throughout"
```

### BPM Ranges
- **20-60 BPM:** Ambient, meditation, ballads
- **60-80 BPM:** Emotional ballads, laid-back hip-hop
- **80-120 BPM:** Pop, rock, country
- **120-160 BPM:** Dance, punk, energetic
- **160+ BPM:** Electronic, extreme genres

### Exceptional Tempo Changes
Only when narratively justified:
```
"Virelan clockwork starting at 100 BPM, mechanically winding down to 70 BPM as music box loses power"
```

**Use arrangement building instead of tempo escalation for musical progression.**

## Echo System

Use purposefully, not habitually. Most lines should have NO echo.

### Three Types

**Emphasis:** `(repeated phrase)`
```
The power will grow until the end (until the end)
```

**Call-and-Response:** `call // response`
```
Our love will always grow // Forever will I love
The battle cry rings out // We stand as one!
```

**Fragmented/Glitch:** `word // other word`
```
Gears go click // but data flows
Crown corrupts // while server grows
```

**Note:** The multi-line call-and-response format from Suno 4.5 no longer works reliably. Use `//` on a single line instead.

## Field Coordination

### Style Field Schedules Everything
List every instrument that appears anywhere in the song with timeline.

### Lyrics Field Triggers Scheduled Elements
`[Tags]` reference elements already planned in style field.

### Example Coordination

**Style Field:**
```
Folk ballad at 85 BPM maintaining steady energy. Solo acoustic guitar foundation, adding strings at verse 2, full folk arrangement with harmonies at final chorus.
```

**Lyrics Field:**
```
## Verse 1
[Solo acoustic guitar with contemplative pulse]
Opening lyrics...

## Verse 2
[Acoustic guitar with string section building emotion]
Building narrative...

## Final Chorus
[Full folk arrangement with layered harmonies]
Climactic resolution...
```

## Excluded Styles Field

Format as comma-separated list in code block:
```
Heavy metal, EDM, country, jazz fusion, dubstep, industrial techno, death metal, polka, disco, trap music, modern pop, electronic dance
```

Customize for each theme to prevent atmosphere-breaking genres.

## Quality Checkpoints

### Before Generating:
- ✓ Custom Mode with separated fields
- ✓ Single narrative tags (no multiple brackets)
- ✓ Voice styles use `[[voice style]]` format
- ✓ Call-and-response uses `call // response` format
- ✓ Style field schedules all instruments used in lyrics
- ✓ Single BPM unless narratively justified
- ✓ Echo usage is purposeful and minimal

### Success Indicators:
- No extended intros or gaps between sections
- Vocal entry happens as planned
- Arrangement follows timeline
- Clean field separation maintained
- tempo consistency

## Quick Fix Reference

**Structure Headers:** Keep clean, no mixed content
**Performance Tags:** Single narrative descriptions only
**Voice Styles:** Use `[[voice style]]` format
**Call-and-Response:** Use `call // response` on single line
**Tempo:** Single BPM as default, justified changes only
**Coordination:** Style field plans, lyrics field triggers

Remember: These rules maximize Suno 5.0's capabilities. Single narrative tags eliminate processing gaps, `[[voice style]]` provides reliable voice processing, `//` format handles call-and-response correctly, consistent tempo provides musical stability, and proper field coordination ensures your vision translates accurately.