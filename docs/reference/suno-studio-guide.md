# Suno Studio Guide

**Description:** Practical guide to using Suno Studio for song editing and production
**Source:** Multiple web sources (see Sources section)
**Download Date:** 2025-12-03

---

## What is Suno Studio?

A web-based Generative Audio Workstation (GAW) that combines traditional DAW functionality with AI-powered music creation. Exclusive to Premier plan subscribers.

**Core principle:** "Troubleshoot in place; don't re-roll the whole song."

---

## Quick-Start Workflow

1. Open Studio → New Project
2. Import audio (existing song, riff, or voice note)
3. Draft with default sliders
4. **Lock the chorus first** (lower Weirdness, higher Style)
5. Rewrite verses for clarity
6. Extend 1-2 bars for smooth transitions
7. Export or extract stems

---

## Core Tools

| Tool | What It Does |
|------|--------------|
| **Rewrite** | Keep section role; change phrasing/lyrics only |
| **Remake** | Generate entirely new musical idea |
| **Extend** | Append bars at tail without altering existing |
| **Reorder** | Move blocks on timeline |
| **Delete** | Remove region (engine handles crossfades) |
| **Replace** | Regenerate a selected region with new prompt |

---

## The Three Sliders

### Weirdness (Safe → Chaos)
Controls how experimental the generation is.

| Section | Recommended Range |
|---------|-------------------|
| Chorus | 35-45 (conservative, radio-safe) |
| Verse | 40-55 (lyric-focused) |
| Bridge | 55-70 (novelty/experimental) |

### Style Influence (Loose → Strong)
How closely output follows your style prompt.

| Section | Recommended Range |
|---------|-------------------|
| Chorus | 70-85 |
| Verse | 55-70 |
| Bridge | 45-60 |

### Audio Influence (uploads only)
How much the uploaded audio drives the generation.

| Use Case | Recommended Range |
|----------|-------------------|
| Featured vocal/riff | 60-75 |
| Texture/accompaniment | 20-40 |

**Pro tip:** Adjust one slider at a time; compare ~20-30 second regions.

---

## Stem Extraction

Access via More Actions (...) → Get Stems:
- **Original option:** Vocals + Instrumental (2 stems)
- **12-track option:** Vocals, drums, bass, guitar, synths, etc.

**When to extract stems:**
- Before making major arrangement decisions (lets you A/B alternatives)
- When you need to mute/replace specific instruments
- For external DAW finishing

---

## Remaster

Three variation strengths:

| Setting | When to Use |
|---------|-------------|
| **Subtle** | Already like track; want cleaner mix, smoother balance, clearer pronunciation |
| **Normal** | Keep true to original with slight refresh |
| **High** | Experiment with new vocal tone, instrument balance, creative details |

**Note:** Remaster won't change lyrics or drastically alter style.

---

## Comping (Combining Takes)

Studio generates two versions called **Take Lanes**. You can:
1. Compare using speaker icons
2. Select portions from each version you like
3. Combine them into one edited section
4. Click "Copy to Main Track"

This is powerful for getting the perfect chorus from one take and the perfect verse from another.

---

## Common Problems & Fixes

| Problem | Cause | Fix |
|---------|-------|-----|
| Inconsistent hook | Weirdness too high | Remake chorus with lower Weirdness, higher Style; freeze it |
| Crowded verse | Too many midrange parts | Rewrite; simplify instrumentation tags |
| Hard cuts between sections | Zero-tail sections | Extend exits by 1-2 bars |
| Upload being ignored | Audio Influence too low | Raise Audio Influence |
| Timing drift | Unclear BPM/key | Add BPM and key info; remake only drifting section |
| Muddy/quiet vocals | Mix balance | Add "clear, articulated vocals; present in mix" then Remaster |

---

## Three Production Workflows

### A) Upload-Led Song
Best when you have a vocal or riff to build around.

1. Import clean WAV (trim silence, minimal effects)
2. Set Audio Influence 60-75
3. Keep Weirdness near 50 for stability
4. Lock chorus with constrained sliders
5. Rewrite verses for diction/space
6. Extend transitions; export stems

### B) AI-First, Human Vocal Later
Best for producing a backing track.

1. Draft instrumental + guide vocal
2. Extract stems
3. Mute AI lead; import recorded human vocal
4. Remake only the bridge; freeze chorus
5. Export stems for final mix

### C) Remix/Arrangement Lab
Best for experimenting with structure.

1. Import full track; extract stems
2. Mute/replace specific instruments
3. Reorder sections; generate new bridge
4. Extend outro for clean tail
5. Export stems

---

## When to Fix In Studio vs DAW

| Issue Type | Where to Fix |
|------------|--------------|
| Arrangement (too dense, wrong structure) | Studio |
| Tone/EQ issues | Export stems → DAW |
| Section doesn't work | Studio (Replace/Remake) |
| Mix balance | Try Remaster first, then DAW if needed |

Use consistent sample rate/bit depth across exports.

---

## Export Options

Click Export (top right):
- **Full Song:** Exports entire track to Suno Library
- **Selected Time Range:** Exports highlighted sections only
- **Multitracks:** Downloads individual stems as separate files

---

## Pro Tips

1. **Lock chorus early** - Get it right, freeze it, then iterate on verses
2. **Extend into/out of choruses** by 1-2 bars to avoid hard cuts
3. **Solo each stem first** to decide: keep, mute, or replace
4. **Rewrite for diction** - use Remake only for structural changes
5. **One slider at a time** - easier to understand what's changing
6. **Auto-save is on** - access version history via Project Menu → Versions

---

## For Duet Verification (Your Current Use Case)

Since you're using Studio primarily for checking duets:

1. Import the song
2. Extract stems (12-track option)
3. Solo the vocal stem to hear both voices clearly
4. If one voice is wrong, use **Replace** on that section with a prompt specifying the correct voice
5. Alternatively, extract stems and rebuild with the correct vocal direction

---

## Sources

- [Suno Studio Complete Guide - Jack Righteous](https://jackrighteous.com/en-us/blogs/guides-using-suno-ai-music-creation/suno-studio-v5-complete-guide)
- [Introduction to Studio - Suno Help](https://help.suno.com/en/articles/7940161)
- [Remaster - Suno Help](https://help.suno.com/en/articles/8105281)
- [How to use: Stem Extraction - Suno Help](https://help.suno.com/en/articles/6141441)
- [How to Use: Song Editor - Suno Help](https://help.suno.com/en/articles/6141505)
- [Suno Studio Tutorial - Medium](https://medium.com/@J.S.Matkowski/suno-studio-tutorial-from-prompt-to-production-acfb31c0bcca)
