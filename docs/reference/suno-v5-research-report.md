# Suno V5 Research Report

**Description:** Comprehensive research on Suno V5 features, formatting changes, and community best practices
**Source:** Multiple web sources (see Sources section)
**Download Date:** 2025-12-02

---

## Executive Summary

Suno V5 was released in September 2025 alongside Suno Studio, representing a significant upgrade from V4.5. The key changes focus on:
- Higher audio fidelity with cleaner mixes
- More natural vocal phrasing and pronunciation
- Better prompt adherence (reported ~90% success rate)
- 10x faster processing
- Tighter Studio integration with stem editing

**Important Finding:** The `[[voice style]]` double-bracket syntax and `//` call-and-response format we implemented earlier are **not documented** in any official or community resources. Standard Suno formatting uses single brackets `[tag]` and parentheses `(ad-lib)`. We may want to verify these experimental formats work reliably or revert to documented syntax.

---

## V5 vs V4.5: Key Differences

### Audio Quality
- V5: Higher fidelity, cleaner studio mix out-of-the-box, better instrument separation
- V4.5: Still preferred for heavy genres (metal, experimental), longer emotional range

### Vocals
- V5: More natural pronunciation and phrasing, tighter syllable alignment
- V5: Phonetic hacks less necessary (but still useful for names/terms)
- V5: Better at following detailed vocal direction

### Prompt Handling
- V5: Responds to more nuanced, detailed prompts
- V5: Primary structural control has shifted to the Studio editor
- V5: Tags are "Studio-aware, emotionally accurate, and more consistent"

### Features
- V5: Up to 12 stems, section rewrite/reorder, extended uploads
- V5: New Remaster function for post-generation polish
- V5: MIDI export, single stem replacement
- V5: "Hooks" feature for short video clips

---

## Formatting Syntax Reference

### Structure Tags (Square Brackets)
Standard metatags for song structure:
```
[Intro]
[Verse 1]
[Pre-Chorus]
[Chorus]
[Bridge]
[Outro]
[Interlude]
[Solo]
[Break]
```

**Best Practices:**
- Tags are most impactful in first 20-30 words
- Keep tags short (1-3 words)
- Front-load control by putting key tags in first 3-5 lines
- Use around section changes for best effect

### Mood/Energy Tags
```
[Mood: Uplifting]
[Energy: High]
[Emotional]
[Intimate]
[Anthemic]
```

### Vocal Style Tags
```
[Female Narrator]
[Diva Solo]
[Gospel Choir]
[Primal Scream]
[Rap Verse]
[Vocal Style: Whisper]
[Vocal Effect: Reverb]
```

### Instrumentation Tags
```
[Instrument: Warm Rhodes]
[Instrument: Strings (Legato)]
[Violin Break]
[Drum Break]
[Solo acoustic guitar]
```

### Parentheses Usage (Ad-libs/Background)
Parentheses create ad-libs or background vocals:
```
Main lyric line (oh yeah)
Call out loud (hey!)
```

**Warning:** Parentheses behavior is inconsistent in V5:
- Sometimes read as background vocals
- Sometimes interpreted as style/processing cues
- Keep parenthetical content very short and simple
- Consider using `(ad lib: "text")` for explicit ad-libs

### Punctuation Effects
- **Ellipsis (...):** Slows delivery, creates pause
- **Exclamation (!):** Emphasizes, increases energy
- **Question (?):** Can modify tone
- **ALL CAPS:** May make vocals louder/more distinct
- **Hyphens:** Extend vowels (`lo-ove`, `sooo-long`)

---

## Voice/Vocal Control in V5

### Top-Anchor Approach
Place vocal descriptors at the start of your prompt:
```
Female pop vocalist, breathy, intimate, 90s R&B groove
```

### Timbre and Tone Descriptors
Use these terms to shape voice character:
- **Texture:** smoky, airy, bright, nasal, warm, raspy, velvety
- **Breathiness:** breathy, audible air between lines, close-mic intimacy
- **Register:** head voice, chest mix, falsetto

### Vocal Identity Parameters
- **Range:** "stay within G3-C5", "head voice in pre-chorus"
- **Accent:** "light American accent", "UK indie lilt", "clear diction"
- **Emotion:** wistful, yearning, confident, defiant, cathartic, playful

### Per-Section Emotional Mapping
- **Verse:** low dynamics, tight phrasing, minimal vibrato
- **Pre-Chorus:** increase tension, shorter phrases, rising intervals
- **Chorus:** open vowels, sustained high notes, vibrato as color
- **Bridge:** new texture, dynamic lift, altered timbre ("grainier tone")

### What NOT to Do
- Don't request contradictory qualities ("raw and breathy" + "studio-perfect")
- Pick ONE primary vocal attribute, add ONE secondary
- Avoid vague descriptors - be specific

---

## Style Field Best Practices

### Character Limit
Style field is limited to **120 characters** in some contexts.

### Optimal Structure
```
[Genre] at [BPM] opening with [instrumentation], [development], [resolution]. [Atmosphere]. [Emotional metaphor].
```

### Example
```
Folk ballad at 85 BPM opening with fingerpicked acoustic guitar and vulnerable vocals, adding warm string section at verse 2, building to full folk arrangement with layered harmonies and church reverb at final chorus. Progression feels like personal confession becoming universal truth.
```

### Order Matters
First genre/modifier has most influence; each subsequent has less.

### Recommended Formula
```
1 mood + 1-2 genres + 1-3 instruments + structure
```

---

## Tempo Guidelines

### Always Use BPM (Never Italian Terms)
```
Good: "85 BPM", "mid-tempo, 90 BPM"
Bad: "Moderato", "Allegro"
```

### BPM Reference Ranges
| Range | Use Cases |
|-------|-----------|
| 20-60 BPM | Ambient, meditation, funeral dirges |
| 60-80 BPM | Emotional ballads, laid-back hip-hop |
| 80-120 BPM | Pop, rock, country, walking pace |
| 120-160 BPM | Dance, punk, energetic pop |
| 160+ BPM | Electronic dance, extreme genres |

### Tempo + Feel
Include rhythm descriptor when crucial:
```
"mid-tempo, 90 BPM, swung feel"
"fast, 140 BPM, straight 4/4"
```

---

## V5 Prompt Patterns That Work

### 1. Indie-Pop Anthem
- BPM: 102-112
- Structure: intro - verse - pre-chorus - chorus - verse 2 - bridge - double chorus
- Key: "anthemic chorus with a 4-word repeat"

### 2. Lo-Fi Study Loop
- BPM: 70-84
- Key: "loop-friendly, no abrupt stops"
- Modifiers: "vinyl crackle low", "low-pass @ 12kHz"

### 3. Acoustic Folk Story
- BPM: 84-100
- Key: "narrative verses with specific imagery"
- Approach: verse-led, fingerpicked guitar, intimate vocals

### 4. Call-and-Response Hooks
Include in style: "call-and-response hook"
```
Reggae-Afrobeat fusion; offbeat skank guitar, tight afrobeat drums, deep bass; baritone lead; call-and-response hook; triumphant
```

---

## Common Problems and Fixes

### 1. Repetitive Output
**Fix:** Add structure cue: "start soft - strong chorus - short bridge"

### 2. Muddy/Quiet Vocals
**Fix:** Add "clear, articulated vocals; present in the mix" then Remaster

### 3. Ignored Prompts/Wrong Style
**Fix:** Simplify to 1 mood + 1-2 genres + 1-3 instruments + structure

### 4. Style Changes During Extend
**Fix:** Restate genre and mood: "continue same [genre] palette and tempo"

### 5. Misaligned Lyrics
**Fix:** Shorten long lines, use clear [Verse]/[Chorus] labels

### 6. Robotic Vocals
**Fix:** Add "micro-timing variation, less quantized, breath pickups, ghost notes"

### 7. Garbled Output
**Fix:** Retry with simpler prompts, remove special characters

### 8. Generic Lyrics (echoes, neons, algorithms)
**Known Issue:** V5 generates somewhat generic vocabulary currently

---

## Recommendations for music-engine-rowan

Based on this research, here are suggested updates:

### 1. Verify Non-Standard Syntax
The `[[voice style]]` and `//` call-and-response formats we implemented are **not documented anywhere**. We should:
- Test these formats extensively to confirm they work
- If unreliable, revert to documented patterns:
  - Voice: `[Vocal Style: Whisper]` or descriptors in style field
  - Call-response: Include "call-and-response" in style, or use parentheses

### 2. Add Top-Anchor Approach
Recommend placing vocal/style descriptors at prompt start:
```
[Vocal: Female, breathy, intimate]
[Genre: 90s R&B groove]
```

### 3. Update Syllable Guidelines
Add recommendation: Keep lines 6-10 syllables for natural meter

### 4. Add Troubleshooting Section
Include common V5 issues and fixes in formatting guide

### 5. Update for Studio Workflow
Consider adding guidance for Suno Studio features:
- Stem editing workflow
- Remaster usage
- Section replace vs full regeneration

### 6. Simplify Prompt Recommendations
V5 prefers simpler, more direct prompts:
- 1 mood + 1-2 genres + 1-3 instruments
- Remove vague language
- Use short, directive phrases

### 7. Consider V5 vs V4.5 Guidance
Add notes on when to use each version:
- V5: Polished tracks, soft genres, professional output
- V4.5: Heavy genres (metal), experimental, longer emotional range

---

## Sources

### Official Documentation
- [Introducing v5 - Suno Knowledge Base](https://help.suno.com/en/articles/8105153)
- [V4.5 - Suno Knowledge Base](https://help.suno.com/en/categories/1389249)
- [call-and-response - Suno Style](https://suno.com/style/call-and-response)

### Comprehensive Guides
- [Suno v5 and Studio: Complete Guide - Medium](https://medium.com/@creativeaininja/suno-v5-and-studio-the-complete-guide-to-professional-ai-music-production-d55c0747a48e)
- [Suno v5 vs v4.5: Upgrade Guide - Jack Righteous](https://jackrighteous.com/en-us/blogs/guides-using-suno-ai-music-creation/suno-v5-vs-v4-5-upgrade-guide)
- [Suno V5 Playbook - Jack Righteous](https://jackrighteous.com/en-us/blogs/guides-using-suno-ai-music-creation/suno-v5-playbook-complete-guide)
- [Suno Troubleshooting Hub - Jack Righteous](https://jackrighteous.com/en-us/blogs/guides-using-suno-ai-music-creation/suno-45-plus-troubleshooting-hub)

### Formatting & Metatags
- [Suno AI Meta Tags Guide - Jack Righteous](https://jackrighteous.com/en-us/pages/suno-ai-meta-tags-guide)
- [Guide to Suno AI Prompting: Metatags - TitanXT](https://www.titanxt.io/post/guide-to-suno-ai-prompting-metatags-explained)
- [Voice Tags - Suno.wiki](https://www.suno.wiki/faq/metatags/voice-tags/)
- [List of Metatags - Suno Wiki](https://sunoaiwiki.com/resources/2024-05-13-list-of-metatags/)
- [Suno Voice Tags - howtopromptsuno.com](https://howtopromptsuno.com/suno-voice-tags)

### Vocal Control
- [What's New in Suno v5: Vocal Controls - Sider.ai](https://sider.ai/blog/ai-tools/what-s-new-in-suno-v5-and-how-to-prompt-its-vocal-controls-like-a-pro)
- [How to instruct Suno v5 with lyrics - CometAPI](https://www.cometapi.com/how-to-instruct-suno-v5-with-lyrics/)

### Prompt Patterns
- [10 Suno v5 Prompt Patterns - Plain English](https://plainenglish.io/blog/i-made-10-suno-v5-prompt-patterns-that-never-miss)
- [Top 20 Prompts for Suno v5 - Sider.ai](https://sider.ai/blog/ai-tools/top-20-prompts-for-suno-v5-to-generate-realistic-songs-with-vocals-instrumentation)
- [daveshap/suno - GitHub](https://github.com/daveshap/suno)

### General Resources
- [Suno AI v5 Master List - Medium](https://medium.com/@HASARUTHRA/suno-v5-ai-music-2025-master-list-of-prompts-styles-and-mix-47d1a4970a23)
- [Mastering Suno Prompts 2025 - Skywork.ai](https://skywork.ai/skypage/en/Mastering-Suno-Prompts:-The-Ultimate-2025-Guide-to-AI-Music-Creation/1975069867135528960)
- [howtopromptsuno.com Genre List](https://howtopromptsuno.com/genre-list)

---

## Key Takeaways

1. **V5 is more polished but more conventional** - Great for professional output, but may require more effort for experimental music

2. **Simpler prompts work better** - V5 responds well to crisp, directive language rather than complex multi-tag instructions

3. **Documented syntax uses single brackets** - No evidence for `[[double brackets]]` in any source

4. **Parentheses are unpredictable** - Use sparingly, keep short, expect variation

5. **Front-load your intent** - Put most important style/vocal direction at the beginning

6. **BPM matters more than ever** - Always specify, include feel descriptor when relevant

7. **Troubleshoot in place** - Use Replace/Remaster rather than full regeneration

8. **V4.5 still has uses** - Heavy genres, experimental music, emotional range
