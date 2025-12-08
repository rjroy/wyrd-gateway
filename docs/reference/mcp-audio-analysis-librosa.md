---
description: MCP server concept for audio analysis using librosa
purpose: Enable Claude Code to extract musical features from audio files
created: 2025-12-06
---

# MCP Server Concept: Audio Analysis with librosa

## Purpose

Provide Claude Code with audio analysis capabilities via MCP tools, enabling extraction of musical features from audio files.

## Suggested Tools

### `analyze-audio`

**Description:** Full analysis of an audio file returning all extractable features

**Parameters:**
- `file_path` (required): Absolute path to audio file
- `output_format` (optional): "json" | "markdown" (default: json)

**Returns:**
- tempo_bpm: float
- estimated_key: string (e.g., "C major", "A minor")
- time_signature: string
- duration_seconds: float
- beat_positions: array of timestamps
- sections: array of {start, end, label} for detected segments

---

### `get-tempo`

**Description:** Quick tempo/BPM extraction only

**Parameters:**
- `file_path` (required): Absolute path to audio file

**Returns:**
- tempo_bpm: float
- beat_positions: array of timestamps

---

### `get-key`

**Description:** Estimate musical key

**Parameters:**
- `file_path` (required): Absolute path to audio file

**Returns:**
- key: string
- mode: "major" | "minor"
- confidence: float (0-1)

---

### `get-chroma`

**Description:** Extract chromagram (pitch class) data

**Parameters:**
- `file_path` (required): Absolute path to audio file
- `resolution` (optional): "beat" | "time" (default: beat)

**Returns:**
- chroma_features: 12xN array (C, C#, D, ... B over time)
- timestamps: array

---

### `get-spectrogram`

**Description:** Generate mel spectrogram visualization

**Parameters:**
- `file_path` (required): Absolute path to audio file
- `output_path` (required): Where to save PNG image

**Returns:**
- image_path: string
- sample_rate: int
- duration_seconds: float

---

### `detect-sections`

**Description:** Identify structural segments (verse, chorus, bridge, etc.)

**Parameters:**
- `file_path` (required): Absolute path to audio file

**Returns:**
- sections: array of {start_time, end_time, label, confidence}

---

### `compare-audio`

**Description:** Compare two audio files for similarity

**Parameters:**
- `file_path_a` (required): First audio file
- `file_path_b` (required): Second audio file

**Returns:**
- tempo_similarity: float (0-1)
- key_match: boolean
- chroma_similarity: float (0-1)
- overall_similarity: float (0-1)

---

### `separate-stems`

**Description:** Separate audio into harmonic and percussive components

**Parameters:**
- `file_path` (required): Absolute path to audio file
- `output_directory` (required): Where to save separated files

**Returns:**
- harmonic_path: string
- percussive_path: string

---

## Dependencies

```
librosa>=0.10.0
numpy
soundfile
matplotlib  # for spectrogram visualization
```

## Supported Audio Formats

WAV, MP3, FLAC, OGG, M4A (via soundfile/audioread)

## Example Workflow Integration

After generating a song in Suno and downloading the audio:

1. `analyze-audio` → Get full feature extraction
2. Compare against reference track with `compare-audio`
3. Store results in song directory as `audio-analysis.md`
4. Use analysis to inform production adjustments or verify tempo/key accuracy

## Implementation Notes

- librosa loads audio as mono by default; consider stereo option for `separate-stems`
- Large files may need chunked processing
- Beat detection works best on music with clear rhythm
- Key detection confidence varies with audio complexity
