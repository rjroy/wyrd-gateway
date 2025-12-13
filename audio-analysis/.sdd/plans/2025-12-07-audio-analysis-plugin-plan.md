---
specification: [.sdd/specs/2025-12-07-audio-analysis-plugin.md](./../specs/2025-12-07-audio-analysis-plugin.md)
status: Approved
version: 1.0.0
created: 2025-12-07
last_updated: 2025-12-07
authored_by:
  - Ronald Roy <gsdwig@gmail.com>
---

# Audio Analysis Plugin - Technical Plan

## Overview

This plan details the technical approach for building a Claude Code plugin that provides audio and MIDI file analysis capabilities through standalone Python scripts. The plugin follows a "capabilities-first" design where scripts output structured JSON to stdout, enabling Claude to extract musical information (tempo, key, chords, structure) without implementing orchestration logic.

The architecture uses two battle-tested Python libraries—**librosa** for audio analysis and **music21** for MIDI analysis—wrapped in single-purpose CLI scripts following the existing wyrd-gateway plugin conventions.

## Architecture

### System Context

```
┌─────────────────────────────────────────────────────────────────┐
│                        Claude Code                               │
│  ┌─────────────────┐    ┌─────────────────────────────────────┐ │
│  │ audio-analyzer  │    │ midi-analyzer                       │ │
│  │ skill           │    │ skill                               │ │
│  │ (guidance docs) │    │ (guidance docs)                     │ │
│  └────────┬────────┘    └────────┬────────────────────────────┘ │
│           │                      │                               │
│           ▼                      ▼                               │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │                     Bash Tool                               │ │
│  │    python analyze_tempo.py /path/to/file.mp3                │ │
│  │    python analyze_midi_chords.py /path/to/file.mid          │ │
│  └────────┬────────────────────────────────────────────────────┘ │
└───────────┼──────────────────────────────────────────────────────┘
            │
            ▼
┌─────────────────────────────────────────────────────────────────┐
│              audio-analysis-plugin/scripts/                      │
│  ┌──────────────────┐  ┌──────────────────┐  ┌────────────────┐ │
│  │ Audio Scripts    │  │ MIDI Scripts     │  │ Shared Utils   │ │
│  │ - tempo.py       │  │ - midi_chords.py │  │ - validation   │ │
│  │ - key.py         │  │ - midi_key.py    │  │ - json_output  │ │
│  │ - beats.py       │  │ - midi_rhythm.py │  │ - error_handler│ │
│  │ - structure.py   │  │ - midi_melody.py │  │                │ │
│  │ - chroma.py      │  │ - midi_struct.py │  │                │ │
│  │ - spectrogram.py │  │                  │  │                │ │
│  │ - hpss.py        │  │                  │  │                │ │
│  │ - compare.py     │  │                  │  │                │ │
│  └──────────────────┘  └──────────────────┘  └────────────────┘ │
│              │                   │                               │
│              ▼                   ▼                               │
│  ┌──────────────────┐  ┌──────────────────┐                     │
│  │ librosa          │  │ music21          │                     │
│  │ soundfile        │  │ mido (fallback)  │                     │
│  └──────────────────┘  └──────────────────┘                     │
└─────────────────────────────────────────────────────────────────┘
```

### Components

| Component | Responsibility | Location |
|-----------|---------------|----------|
| **Plugin Manifest** | Declare plugin name, version, author | `.claude-plugin/plugin.json` |
| **Audio Analyzer Skill** | Guide Claude on which audio scripts to use for which questions | `skills/audio-analyzer/SKILL.md` |
| **MIDI Analyzer Skill** | Guide Claude on which MIDI scripts to use for which questions | `skills/midi-analyzer/SKILL.md` |
| **Audio Scripts** | Individual Python scripts for each audio analysis function | `scripts/audio/` |
| **MIDI Scripts** | Individual Python scripts for each MIDI analysis function | `scripts/midi/` |
| **Shared Utilities** | Validation, error handling, JSON output formatting | `scripts/shared/` |

### Directory Structure

```
audio-analysis-plugin/
├── .claude-plugin/
│   └── plugin.json
├── skills/
│   ├── audio-analyzer/
│   │   ├── SKILL.md
│   │   └── reference/
│   │       └── audio-script-guide.md
│   └── midi-analyzer/
│       ├── SKILL.md
│       └── reference/
│           └── midi-script-guide.md
├── scripts/
│   ├── audio/
│   │   ├── analyze_tempo.py
│   │   ├── analyze_key.py
│   │   ├── analyze_beats.py
│   │   ├── analyze_structure.py
│   │   ├── analyze_chroma.py
│   │   ├── generate_spectrogram.py
│   │   ├── analyze_hpss.py
│   │   └── compare_audio.py
│   ├── midi/
│   │   ├── analyze_midi_key.py
│   │   ├── analyze_midi_chords.py
│   │   ├── analyze_midi_melody.py
│   │   ├── analyze_midi_rhythm.py
│   │   ├── analyze_midi_structure.py
│   │   └── analyze_midi_metrics.py
│   └── shared/
│       ├── __init__.py
│       ├── validation.py
│       ├── output.py
│       └── errors.py
├── requirements.txt
├── pyproject.toml
└── tests/
    ├── conftest.py
    ├── test_audio_scripts.py
    ├── test_midi_scripts.py
    └── test_shared.py
```

## Technical Decisions

### TD-1: Library Selection for Audio Analysis

**Choice**: librosa as primary audio analysis library

**Requirements**: REQ-F-1 through REQ-F-8 (all audio analysis), REQ-NF-1 (performance)

**Rationale**:
- **Comprehensive feature set**: librosa provides all required audio analysis capabilities out of the box—tempo estimation (`beat.tempo`), key detection (via chroma features), beat tracking (`beat.beat_track`), chromagram computation (`feature.chroma_cqt`), spectrogram generation, and harmonic-percussive source separation (`effects.hpss`)
- **Performance**: Built on NumPy/SciPy with optimized C extensions; meets 30-second target for typical files
- **Industry standard**: Most widely used Python audio analysis library, well-documented, actively maintained (v0.11.0 as of 2025)
- **Format support**: Combined with soundfile, supports WAV, FLAC, OGG natively; MP3/M4A via ffmpeg (common system dependency)

**Alternatives considered**:
- **essentia**: More comprehensive music analysis but heavier install, less Pythonic API
- **aubio**: Excellent for beat/tempo but limited feature extraction
- **Custom implementation**: Unnecessary given librosa's maturity

### TD-2: Library Selection for MIDI Analysis

**Choice**: music21 as primary MIDI analysis library

**Requirements**: REQ-F-9 through REQ-F-16 (all MIDI analysis)

**Rationale**:
- **Music theory focus**: music21 provides built-in key detection (Krumhansl-Schmuckler algorithm), chord analysis with Roman numeral notation, and sophisticated music theory representations—exactly what the spec requires
- **Analytical depth**: Unlike mido (I/O focused) or pretty_midi (data extraction), music21 is designed for musicological analysis including modulation detection, voice leading, and structural analysis
- **Academic pedigree**: Developed at MIT, used in music research, handles complex scores correctly

**Alternatives considered**:
- **mido**: Excellent for MIDI I/O but no analysis capabilities; would require building all music theory from scratch
- **pretty_midi**: Good for data extraction but limited music theory support; no Roman numeral analysis, weaker key detection
- **Combination approach**: Could use pretty_midi for performance-critical tasks, but music21 is fast enough for our file size limits

### TD-3: Script Consolidation Strategy

**Choice**: One script per major analysis category (8 audio + 6 MIDI scripts)

**Requirements**: REQ-NF-5 (single responsibility), REQ-NF-6 (extensibility)

**Rationale**:
- **Balance granularity vs. overhead**: Very fine-grained scripts (one per output field) would create 20+ scripts and excessive invocation overhead. Very coarse scripts would violate single responsibility.
- **Natural groupings**: Audio analysis naturally groups into: tempo, key, beats, structure, chroma, spectrogram, HPSS, comparison. MIDI into: key/modulation, chords, melody, rhythm, structure, metrics.
- **Independent evolution**: Each script can be improved without affecting others
- **Clear mapping**: Users can easily understand which script answers which question

### TD-4: Key Detection Approach for Audio

**Choice**: Chroma-based key detection with librosa + Krumhansl-Schmuckler weights

**Requirements**: REQ-F-2 (key estimation), REQ-F-23 (ambiguous key handling)

**Rationale**:
- librosa provides chromagram computation; applying Krumhansl-Schmuckler correlation against key profiles is straightforward
- Can compute confidence as correlation coefficient, enabling multi-candidate output when below threshold
- Same algorithm as music21 uses internally, providing consistency between audio and MIDI key detection
- Well-established approach in MIR (Music Information Retrieval) research

**Implementation note**: Will use `librosa.feature.chroma_cqt` (constant-Q transform chromagram) which handles varying frequencies better than STFT-based chromagram.

### TD-5: JSON Output Schema Design

**Choice**: Consistent JSON schema with metadata envelope for all scripts

**Requirements**: REQ-NF-2 (valid JSON), REQ-NF-3 (error messages)

**Rationale**: Every script must output parseable JSON. A consistent envelope simplifies Claude's parsing and error handling:

```json
{
  "status": "success|error",
  "file": "/path/to/analyzed/file",
  "analysis_type": "tempo|key|beats|...",
  "duration_seconds": 180.5,
  "truncated": false,
  "data": { ... },
  "warnings": [],
  "error": null
}
```

- **`status`**: Enables quick success/failure check
- **`file`**: Echo back for confirmation
- **`analysis_type`**: Self-documenting output
- **`duration_seconds`**: Context for interpreting results
- **`truncated`**: Indicates if 10-minute limit was applied (REQ-F-22)
- **`data`**: Analysis-specific payload (varies by script)
- **`warnings`**: Non-fatal issues (e.g., "mono audio converted from stereo")
- **`error`**: Error details when status is "error"

### TD-6: File Validation Strategy

**Choice**: Centralized validation in shared module with early-exit pattern

**Requirements**: REQ-NF-10 (path safety), REQ-NF-11 (file size limit), REQ-F-20/21 (error handling)

**Rationale**:
- All scripts need the same validations: file exists, no path traversal, size < 100MB, supported format
- Centralizing in `shared/validation.py` ensures consistent behavior and reduces code duplication
- Early-exit pattern: validate before loading audio/MIDI data to fail fast on invalid input

**Validations performed**:
1. Path normalization and traversal check (reject if `..` resolves outside expected directories)
2. File existence check
3. File size check (reject if > 100MB)
4. Format validation (extension check, then attempt load to verify)

### TD-7: Python Environment Management

**Choice**: pyproject.toml with pinned dependencies, compatible with uv and pip

**Requirements**: REQ-NF-8 (Python 3.9+), REQ-NF-9 (pinned versions), REQ-NF-4 (portability)

**Rationale**:
- Follows art-gen-mcp precedent in this repository
- pyproject.toml is the modern standard, works with both pip and uv
- Pin major versions to ensure reproducibility while allowing patch updates:
  - `librosa>=0.10.0,<0.12`
  - `music21>=9.1,<10`
  - `soundfile>=0.12,<1`

**Portability**: librosa, music21, and soundfile are cross-platform Python libraries with no platform-specific code. Primary development on Linux; validated on macOS. No Windows-specific code paths required; pure Python with NumPy/SciPy backend works identically across platforms.

### TD-8: Skill Documentation Structure

**Choice**: Two SKILL.md files with reference guides providing script catalogs and decision guidance

**Requirements**: REQ-F-17 (two skills), REQ-F-18 (script documentation), REQ-F-19 (decision guidance)

**Rationale**:
- **Two skills** (`audio-analyzer`, `midi-analyzer`) clearly separate concerns and allow Claude to load only relevant context
- **SKILL.md frontmatter** follows wyrd-gateway convention with description field that triggers skill invocation when Claude encounters music analysis questions
- **Reference guides** (`audio-script-guide.md`, `midi-script-guide.md`) document:
  - Available scripts with their command-line interfaces
  - Required and optional arguments
  - Output JSON schema for each script
  - Examples showing typical invocations
- **Decision guidance** maps natural language question types to specific scripts (e.g., "What key is this song in?" → `analyze_key.py`)

**Skill content structure**:
```markdown
# audio-analyzer/SKILL.md
---
description: Analyze audio files (WAV, MP3, FLAC, OGG, M4A) for tempo, key, beats, structure, and harmonic content. Use when user asks about musical properties of audio files.
---

# Audio Analyzer

## When to Use
- User asks about tempo/BPM of an audio file
- User wants to know the key or mode of a song
- User asks about song structure or sections
...

## Available Scripts
See reference/audio-script-guide.md for complete script documentation.

## Quick Reference
| Question Type | Script | Example |
|--------------|--------|---------|
| "What's the tempo?" | analyze_tempo.py | `python analyze_tempo.py song.mp3` |
...
```

## Data Model

### Audio Analysis Output Schemas

**Tempo Analysis** (`analyze_tempo.py`):
```json
{
  "data": {
    "tempo_bpm": 120.5,
    "confidence": 0.87,
    "beat_frames": [0, 22, 44, 66, ...],
    "beat_times": [0.0, 0.5, 1.0, 1.5, ...]
  }
}
```

**Key Analysis** (`analyze_key.py`):
```json
{
  "data": {
    "key": "C",
    "mode": "major",
    "confidence": 0.82,
    "alternative": null
  }
}
```

When confidence < 0.5 (REQ-F-23):
```json
{
  "data": {
    "key": "C",
    "mode": "major",
    "confidence": 0.45,
    "alternative": {
      "key": "A",
      "mode": "minor",
      "confidence": 0.42
    }
  }
}
```

**Structure Analysis** (`analyze_structure.py`):
```json
{
  "data": {
    "sections": [
      {"label": "intro", "start_time": 0.0, "end_time": 15.2},
      {"label": "verse", "start_time": 15.2, "end_time": 45.8},
      {"label": "chorus", "start_time": 45.8, "end_time": 76.3}
    ],
    "num_sections": 3
  }
}
```

**Chromagram** (`analyze_chroma.py`):
```json
{
  "data": {
    "time_points": [0.0, 0.5, 1.0, ...],
    "pitch_classes": ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"],
    "chroma_matrix": [[0.1, 0.2, ...], [0.3, 0.1, ...], ...]
  }
}
```
Note: Limited to 200 time points per REQ-NF-12; longer files are downsampled.

### MIDI Analysis Output Schemas

**Key Analysis** (`analyze_midi_key.py`):
```json
{
  "data": {
    "key": "G",
    "mode": "major",
    "confidence": 0.91,
    "modulations": [
      {"time_seconds": 45.2, "new_key": "D", "new_mode": "major"}
    ]
  }
}
```

**Chord Analysis** (`analyze_midi_chords.py`):
```json
{
  "data": {
    "key_context": "G major",
    "chord_progression": [
      {"time": 0.0, "chord": "Gmaj", "roman": "I", "duration": 2.0},
      {"time": 2.0, "chord": "Cmaj", "roman": "IV", "duration": 2.0},
      {"time": 4.0, "chord": "Dmaj", "roman": "V", "duration": 2.0},
      {"time": 6.0, "chord": "Gmaj", "roman": "I", "duration": 2.0}
    ]
  }
}
```

**Rhythm Analysis** (`analyze_midi_rhythm.py`):
```json
{
  "data": {
    "time_signature": "4/4",
    "tempo_bpm": 120,
    "note_durations": {
      "whole": 2,
      "half": 15,
      "quarter": 48,
      "eighth": 32,
      "sixteenth": 8
    },
    "syncopation_score": 0.23
  }
}
```

**Metrics Analysis** (`analyze_midi_metrics.py`):
```json
{
  "data": {
    "note_count": 542,
    "track_count": 4,
    "voice_leading": {
      "stepwise_motion_pct": 0.72,
      "leap_motion_pct": 0.28,
      "average_interval": 2.3
    },
    "note_density_per_second": 3.2,
    "pitch_range": {"lowest": "C2", "highest": "G5"}
  }
}
```

## Integration Points

### Claude Code Bash Tool

**Integration type**: Direct script invocation via Bash tool
**Data flow**: Claude → Bash → Python script → JSON to stdout → Claude parses result
**Dependencies**: Python 3.9+ installed, dependencies from requirements.txt installed

**Example invocations**:
```bash
# Audio analysis
python /path/to/plugin/scripts/audio/analyze_tempo.py /path/to/song.mp3
python /path/to/plugin/scripts/audio/analyze_key.py /path/to/song.wav

# MIDI analysis
python /path/to/plugin/scripts/midi/analyze_midi_chords.py /path/to/piece.mid
```

### Skill Documentation

Skills provide guidance for Claude on script selection:

**audio-analyzer skill** maps questions to scripts:
- "What's the tempo/BPM?" → `analyze_tempo.py`
- "What key is this in?" → `analyze_key.py`
- "Where are the beat positions?" → `analyze_beats.py`
- "What's the song structure?" → `analyze_structure.py`
- "Show me the harmonic content" → `analyze_chroma.py`
- "Can I see a spectrogram?" → `generate_spectrogram.py`
- "Separate drums from melody" → `analyze_hpss.py`
- "How similar are these tracks?" → `compare_audio.py`

**midi-analyzer skill** maps questions to scripts:
- "What key is this MIDI in?" → `analyze_midi_key.py`
- "What are the chord progressions?" → `analyze_midi_chords.py`
- "Find melodic patterns" → `analyze_midi_melody.py`
- "Analyze the rhythm" → `analyze_midi_rhythm.py`
- "What's the form/structure?" → `analyze_midi_structure.py`
- "How complex is this piece?" → `analyze_midi_metrics.py`

## Error Handling, Performance, Security

### Error Strategy

**Approach**: Fail fast with structured JSON errors, never crash silently

- **Validation errors**: Return immediately with descriptive error in JSON envelope
- **Processing errors**: Catch exceptions, wrap in JSON error response
- **Partial results**: If analysis partially succeeds (e.g., tempo found but beat tracking failed), return partial data with warnings

**Error JSON format**:
```json
{
  "status": "error",
  "file": "/path/to/file.mp3",
  "analysis_type": "tempo",
  "error": {
    "code": "UNSUPPORTED_FORMAT",
    "message": "File format '.aac' is not supported. Supported formats: WAV, MP3, FLAC, OGG, M4A",
    "details": null
  }
}
```

**Error codes**:
- `FILE_NOT_FOUND`: Path doesn't exist
- `PATH_TRAVERSAL`: Attempted directory escape
- `FILE_TOO_LARGE`: Exceeds 100MB limit
- `UNSUPPORTED_FORMAT`: Unknown file extension or format
- `CORRUPT_FILE`: File exists but can't be parsed
- `ANALYSIS_FAILED`: Processing error during analysis

### Performance Targets

**Goal**: <30 seconds for files under 10 minutes (REQ-NF-1)

**Optimizations**:
- Load audio at target sample rate (22050 Hz) rather than native rate to reduce data volume
- Use librosa's lazy loading where possible
- Truncate files >10 minutes before processing (with warning in output)
- Cache intermediate results within single script execution (e.g., load audio once, compute multiple features)

**Expected performance** (based on librosa benchmarks):
- Tempo/beat analysis: 2-5 seconds for 5-minute file
- Key detection: 3-8 seconds for 5-minute file
- Chromagram: 2-4 seconds for 5-minute file
- Structure detection: 5-15 seconds for 5-minute file (most expensive)
- MIDI analysis: <2 seconds for most files (much faster than audio)

### Security Measures

**Path validation** (REQ-NF-10):
- Resolve all paths to absolute using `os.path.realpath()`
- Check that resolved path doesn't escape expected directories
- Reject paths containing `..` that resolve outside working directory

**Resource limits** (REQ-NF-11):
- Check file size before loading: `os.path.getsize(path) < 100 * 1024 * 1024`
- Reject oversized files with clear error message

**No code execution**:
- Scripts only read and analyze files; no user-provided code is executed
- No shell expansion in file paths (use subprocess with list arguments)

## Testing Strategy

### Unit Tests

**Target**: 80%+ coverage on shared utilities and core analysis logic

**Approach**:
- Mock file I/O to avoid test fixtures
- Test validation logic exhaustively
- Test JSON output formatting
- Test error handling paths

**Key test areas**:
- `shared/validation.py`: All validation rules, edge cases (empty files, symlinks, special characters)
- `shared/output.py`: JSON serialization, envelope construction
- `shared/errors.py`: Error code mapping, message formatting

### Integration Tests

**Approach**: Use small (<10 second) test audio/MIDI files committed to test fixtures or generated programmatically

**Test scenarios**:
1. **Happy path**: Valid audio → correct JSON output with expected fields
2. **Format handling**: Test each supported format (WAV, MP3, FLAC, OGG, M4A, MIDI)
3. **Error paths**: Invalid file, missing file, oversized file, unsupported format
4. **Truncation**: 12-minute file → output shows `truncated: true`
5. **Low confidence**: Audio designed to have ambiguous key → alternative provided

**MIDI test files**: Can be generated programmatically using mido (create known chord progressions)

**Audio test files**: Use librosa's example files or generate simple tones with known properties

### Performance Tests

**Approach**: Benchmark scripts against reference files of known duration

**Validation**:
- 5-minute audio file: each script completes in <30 seconds
- 10-minute audio file: each script completes in <30 seconds
- Log actual execution times for tracking regressions

## Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Key detection accuracy <80% on diverse audio | Medium | Medium | Use ensemble approach (multiple chroma types), tune thresholds with test corpus |
| Chord detection fails on complex jazz/classical | Medium | Low | Document limitations in skill guidance; focus accuracy on pop/rock progressions |
| music21 slow on large MIDI files | Low | Medium | Add file size limit for MIDI (10MB); profile and optimize hot paths |
| librosa version conflicts with other plugins | Low | High | Isolate in virtual environment; document in installation instructions |
| ffmpeg not available on user system | Medium | Medium | Document as prerequisite; detect and provide helpful error message |

## Dependencies

### Technical Dependencies

**Python packages** (in requirements.txt):
```
librosa>=0.10.0,<0.12
music21>=9.1,<10
soundfile>=0.12,<1
numpy>=1.20,<3
```

**System dependencies**:
- Python 3.9+ (REQ-NF-8)
- ffmpeg (for MP3/M4A support via librosa)

### Team/Process Dependencies

- None - plugin operates standalone per REQ-NF-7

## Open Questions

- [x] Script organization finalized: 8 audio + 6 MIDI scripts (TD-3)
- [x] Key detection algorithm selected: Krumhansl-Schmuckler (TD-4)
- [x] Skill documentation structure defined: TD-8
- [ ] Should spectrogram output path be required or default to temp directory?
- [ ] Should compare_audio.py support >2 files for batch similarity?
