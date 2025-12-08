---
specification: [.sdd/specs/2025-12-07-audio-analysis-plugin.md](./../specs/2025-12-07-audio-analysis-plugin.md)
plan: [.sdd/plans/2025-12-07-audio-analysis-plugin-plan.md](./../plans/2025-12-07-audio-analysis-plugin-plan.md)
status: Ready for Implementation
version: 1.0.0
created: 2025-12-07
last_updated: 2025-12-07
authored_by:
  - Ronald Roy <gsdwig@gmail.com>
---

# Audio Analysis Plugin - Task Breakdown

## Task Summary
Total: 16 tasks | Complexity Distribution: 4×S, 9×M, 3×L

## Phase 1: Foundation

### TASK-001: Plugin Structure and Shared Utilities
**Priority**: Critical | **Complexity**: M | **Dependencies**: None

**Description**: Create plugin directory structure, manifest, and shared utility modules for validation, error handling, and JSON output formatting.

**Acceptance Criteria**:
- [ ] Plugin manifest at `.claude-plugin/plugin.json` with name, version, author
- [ ] `scripts/shared/validation.py` implements path traversal check, file size limit (100MB), format validation
- [ ] `scripts/shared/output.py` provides JSON envelope with status, file, analysis_type, duration_seconds, truncated, data, warnings, error fields
- [ ] `scripts/shared/errors.py` defines error codes: FILE_NOT_FOUND, PATH_TRAVERSAL, FILE_TOO_LARGE, UNSUPPORTED_FORMAT, CORRUPT_FILE, ANALYSIS_FAILED
- [ ] `scripts/shared/__init__.py` exports utilities
- [ ] `pyproject.toml` with dependencies: librosa>=0.10.0,<0.12, music21>=9.1,<10, soundfile>=0.12,<1, numpy>=1.20,<3
- [ ] `requirements.txt` mirrors pyproject.toml dependencies

**Files**:
- Create: `audio-analysis-plugin/.claude-plugin/plugin.json`
- Create: `audio-analysis-plugin/scripts/shared/__init__.py`
- Create: `audio-analysis-plugin/scripts/shared/validation.py`
- Create: `audio-analysis-plugin/scripts/shared/output.py`
- Create: `audio-analysis-plugin/scripts/shared/errors.py`
- Create: `audio-analysis-plugin/pyproject.toml`
- Create: `audio-analysis-plugin/requirements.txt`

**Testing**: Unit tests for validation functions (path traversal, size check, format check)

---

### TASK-002: Unit Tests for Shared Utilities
**Priority**: High | **Complexity**: M | **Dependencies**: TASK-001

**Description**: Create comprehensive unit tests for shared validation, output, and error modules with mocked file I/O.

**Acceptance Criteria**:
- [ ] Test path traversal rejection for `..` patterns
- [ ] Test file size validation with mock stat
- [ ] Test format validation for supported/unsupported extensions
- [ ] Test JSON envelope construction for success and error cases
- [ ] Test all error code mappings
- [ ] 80%+ coverage on shared modules

**Files**:
- Create: `audio-analysis-plugin/tests/conftest.py`
- Create: `audio-analysis-plugin/tests/test_shared.py`

**Testing**: `pytest tests/test_shared.py -v --cov=scripts/shared`

---

## Phase 2: Audio Analysis Scripts

### TASK-003: Tempo Analysis Script
**Priority**: High | **Complexity**: M | **Dependencies**: TASK-001

**Description**: Create `analyze_tempo.py` using librosa to extract BPM, confidence, beat frames, and beat times.

**Acceptance Criteria**:
- [ ] Accepts audio file path as CLI argument
- [ ] Uses librosa.beat.tempo and beat_track for extraction
- [ ] Returns JSON with tempo_bpm, confidence, beat_frames, beat_times
- [ ] Truncates files >10 minutes with warning
- [ ] Handles errors via shared utilities

**Files**:
- Create: `audio-analysis-plugin/scripts/audio/analyze_tempo.py`

**Testing**: Integration test with known-BPM audio file (120 BPM returns 115-125)

---

### TASK-004: Key Analysis Script
**Priority**: High | **Complexity**: M | **Dependencies**: TASK-001

**Description**: Create `analyze_key.py` using chroma features and Krumhansl-Schmuckler algorithm for key/mode detection.

**Acceptance Criteria**:
- [ ] Uses librosa.feature.chroma_cqt for chromagram
- [ ] Implements Krumhansl-Schmuckler correlation for key profiles
- [ ] Returns key, mode, confidence; provides alternative when confidence <0.5
- [ ] Test suite includes 5+ tonal files with known ground truth keys; >80% correct detection

**Files**:
- Create: `audio-analysis-plugin/scripts/audio/analyze_key.py`

**Testing**: Integration test with C major audio file returns key="C", mode="major", confidence >0.7

---

### TASK-005: Beat and Structure Analysis Scripts
**Priority**: High | **Complexity**: L | **Dependencies**: TASK-001

**Description**: Create `analyze_beats.py` for beat timestamps and `analyze_structure.py` for section detection.

**Acceptance Criteria**:
- [ ] `analyze_beats.py` returns beat positions as timestamps array
- [ ] `analyze_structure.py` identifies sections with start/end times and labels
- [ ] Section boundary accuracy within ±10 seconds for audio
- [ ] Both scripts handle truncation and errors correctly

**Files**:
- Create: `audio-analysis-plugin/scripts/audio/analyze_beats.py`
- Create: `audio-analysis-plugin/scripts/audio/analyze_structure.py`

**Testing**: Verify beat array is non-empty; verify sections have valid time ranges

---

### TASK-006: Chroma and Spectrogram Scripts
**Priority**: Medium | **Complexity**: M | **Dependencies**: TASK-001

**Description**: Create `analyze_chroma.py` for pitch class distribution and `generate_spectrogram.py` for mel spectrogram PNG.

**Acceptance Criteria**:
- [ ] `analyze_chroma.py` returns time_points, pitch_classes, chroma_matrix
- [ ] Chroma output limited to 200 time points; use uniform downsampling when exceeds limit
- [ ] `generate_spectrogram.py` outputs PNG to specified path or temp directory
- [ ] Spectrogram includes axis labels and colorbar

**Files**:
- Create: `audio-analysis-plugin/scripts/audio/analyze_chroma.py`
- Create: `audio-analysis-plugin/scripts/audio/generate_spectrogram.py`

**Testing**: Verify chroma matrix shape; verify PNG file creation

---

### TASK-007: HPSS and Comparison Scripts
**Priority**: Medium | **Complexity**: M | **Dependencies**: TASK-001

**Description**: Create `analyze_hpss.py` for harmonic-percussive separation and `compare_audio.py` for file similarity.

**Acceptance Criteria**:
- [ ] `analyze_hpss.py` uses librosa.effects.hpss, returns component stats
- [ ] `compare_audio.py` accepts two file paths, compares tempo, key, chroma
- [ ] Similarity score normalized 0-1
- [ ] Both complete in <30 seconds for 5-minute files

**Files**:
- Create: `audio-analysis-plugin/scripts/audio/analyze_hpss.py`
- Create: `audio-analysis-plugin/scripts/audio/compare_audio.py`

**Testing**: Verify HPSS returns harmonic/percussive metrics; verify comparison returns similarity scores

---

## Phase 3: MIDI Analysis Scripts

### TASK-008: MIDI Key Analysis Script
**Priority**: High | **Complexity**: M | **Dependencies**: TASK-001

**Description**: Create `analyze_midi_key.py` using music21 for key detection and modulation tracking.

**Acceptance Criteria**:
- [ ] Parses standard MIDI files including multi-track
- [ ] Uses music21's Krumhansl-Schmuckler key detection
- [ ] Returns key, mode, confidence, and modulations array with timestamps
- [ ] Handles ambiguous keys with alternative candidates

**Files**:
- Create: `audio-analysis-plugin/scripts/midi/analyze_midi_key.py`

**Testing**: Test with known key MIDI file; verify modulation detection on Bach piece

---

### TASK-009: MIDI Chord Analysis Script
**Priority**: High | **Complexity**: L | **Dependencies**: TASK-008

**Description**: Create `analyze_midi_chords.py` for chord progression extraction with Roman numeral notation.

**Acceptance Criteria**:
- [ ] Identifies chords with root, quality, and Roman numeral in key context
- [ ] Returns chord_progression array with time, chord, roman, duration
- [ ] Handles common chord types (major, minor, dim, aug, 7ths)
- [ ] Test with known chord progressions (e.g., Bach Minuet) correctly identifies I-V relationships

**Files**:
- Create: `audio-analysis-plugin/scripts/midi/analyze_midi_chords.py`

**Testing**: Bach Minuet in G MIDI identifies I-V progressions

---

### TASK-010: MIDI Melody and Rhythm Scripts
**Priority**: Medium | **Complexity**: M | **Dependencies**: TASK-001

**Description**: Create `analyze_midi_melody.py` for pattern detection and `analyze_midi_rhythm.py` for rhythmic analysis.

**Acceptance Criteria**:
- [ ] `analyze_midi_melody.py` identifies recurring melodic motifs
- [ ] `analyze_midi_rhythm.py` returns time_signature, tempo_bpm, note_durations distribution, syncopation_score
- [ ] Rhythm script handles complex time signatures (6/8, 3/4)

**Files**:
- Create: `audio-analysis-plugin/scripts/midi/analyze_midi_melody.py`
- Create: `audio-analysis-plugin/scripts/midi/analyze_midi_rhythm.py`

**Testing**: Verify rhythm output has valid time signature; verify melody finds repeated patterns

---

### TASK-011: MIDI Structure and Metrics Scripts
**Priority**: Medium | **Complexity**: M | **Dependencies**: TASK-001

**Description**: Create `analyze_midi_structure.py` for form detection and `analyze_midi_metrics.py` for complexity metrics.

**Acceptance Criteria**:
- [ ] `analyze_midi_structure.py` identifies A-B-A form, verse/chorus sections
- [ ] Section boundaries validated against manually-annotated test file (within ±4 measures)
- [ ] `analyze_midi_metrics.py` returns note_count, track_count, voice_leading stats, note_density, pitch_range
- [ ] Stepwise motion percentage calculated correctly

**Files**:
- Create: `audio-analysis-plugin/scripts/midi/analyze_midi_structure.py`
- Create: `audio-analysis-plugin/scripts/midi/analyze_midi_metrics.py`

**Testing**: Verify metrics include all required fields; verify structure identifies at least one section

---

## Phase 4: Integration Tests

### TASK-012: Audio Script Integration Tests
**Priority**: High | **Complexity**: S | **Dependencies**: TASK-003, TASK-004, TASK-005, TASK-006, TASK-007

**Description**: Create integration tests for all audio analysis scripts with test fixtures.

**Acceptance Criteria**:
- [ ] Test each audio script with valid WAV file
- [ ] Test format handling: WAV, MP3, FLAC, OGG
- [ ] Test error paths: missing file, oversized file, corrupted file
- [ ] Test truncation warning for >10 minute file
- [ ] All scripts complete in <30 seconds for 5-minute files

**Files**:
- Create: `audio-analysis-plugin/tests/test_audio_scripts.py`

**Testing**: `pytest tests/test_audio_scripts.py -v`

---

### TASK-013: MIDI Script Integration Tests
**Priority**: High | **Complexity**: S | **Dependencies**: TASK-008, TASK-009, TASK-010, TASK-011

**Description**: Create integration tests for all MIDI analysis scripts.

**Acceptance Criteria**:
- [ ] Test each MIDI script with valid .mid file
- [ ] Test multi-track MIDI handling
- [ ] Test error paths: missing file, corrupted MIDI
- [ ] All JSON outputs are valid and parseable

**Files**:
- Create: `audio-analysis-plugin/tests/test_midi_scripts.py`

**Testing**: `pytest tests/test_midi_scripts.py -v`

---

## Phase 5: Skills and Documentation

### TASK-014: Audio Analyzer Skill
**Priority**: High | **Complexity**: S | **Dependencies**: TASK-012

**Description**: Create audio-analyzer skill with SKILL.md and reference guide documenting all audio scripts.

**Acceptance Criteria**:
- [ ] `SKILL.md` frontmatter has description field triggering on audio analysis questions
- [ ] Reference guide documents each script's CLI interface, arguments, output schema
- [ ] Decision guidance maps question types to scripts (e.g., "What's the tempo?" -> analyze_tempo.py)
- [ ] Examples show typical invocations

**Files**:
- Create: `audio-analysis-plugin/skills/audio-analyzer/SKILL.md`
- Create: `audio-analysis-plugin/skills/audio-analyzer/reference/audio-script-guide.md`

**Testing**: Verify skill loads; verify documentation covers all scripts

---

### TASK-015: MIDI Analyzer Skill
**Priority**: High | **Complexity**: S | **Dependencies**: TASK-013

**Description**: Create midi-analyzer skill with SKILL.md and reference guide documenting all MIDI scripts.

**Acceptance Criteria**:
- [ ] `SKILL.md` frontmatter has description field triggering on MIDI analysis questions
- [ ] Reference guide documents each script's CLI interface, arguments, output schema
- [ ] Decision guidance maps question types to scripts
- [ ] Examples show typical invocations

**Files**:
- Create: `audio-analysis-plugin/skills/midi-analyzer/SKILL.md`
- Create: `audio-analysis-plugin/skills/midi-analyzer/reference/midi-script-guide.md`

**Testing**: Verify skill loads; verify documentation covers all scripts

---

### TASK-016: End-to-End Validation and Documentation
**Priority**: High | **Complexity**: L | **Dependencies**: TASK-014, TASK-015

**Description**: Validate complete plugin, run acceptance tests, and ensure all spec requirements are met.

**Acceptance Criteria**:
- [ ] Spec AT1: 120 BPM audio → tempo_bpm between 115-125
- [ ] Spec AT2: C major audio → key="C", mode="major", confidence >0.7
- [ ] Spec AT3: Bach Minuet MIDI → chord script identifies I-V progressions
- [ ] Spec AT4: Nonexistent file → non-zero exit, JSON error to stdout
- [ ] Spec AT5: All script outputs parse as valid JSON
- [ ] Spec AT6: Skill docs include question→script mapping examples
- [ ] Spec AT7: 5-minute audio analysis <30 seconds
- [ ] Spec AT8: 150MB file returns error without loading
- [ ] Plugin loads correctly in Claude Code debug mode
- [ ] README.md documents installation and usage

**Files**:
- Create: `audio-analysis-plugin/README.md`
- Modify: `audio-analysis-plugin/tests/` (add acceptance tests)

**Testing**: `claude --debug` loads plugin; all pytest tests pass

---

## Dependency Graph
```
TASK-001 ──┬─> TASK-002
           ├─> TASK-003 ──┐
           ├─> TASK-004 ──┤
           ├─> TASK-005 ──┼─> TASK-012 ──> TASK-014 ──┐
           ├─> TASK-006 ──┤                           │
           ├─> TASK-007 ──┘                           │
           ├─> TASK-008 ──> TASK-009 ──┐              ├─> TASK-016
           ├─> TASK-010 ──────────────┼─> TASK-013 ──> TASK-015 ──┘
           └─> TASK-011 ──────────────┘
```

## Implementation Order
**Phase 1** (Foundation): TASK-001, TASK-002
**Phase 2** (Audio Scripts): TASK-003, TASK-004, TASK-005, TASK-006, TASK-007 (can parallelize)
**Phase 3** (MIDI Scripts): TASK-008, TASK-009, TASK-010, TASK-011 (TASK-009 depends on TASK-008)
**Phase 4** (Integration Tests): TASK-012, TASK-013
**Phase 5** (Skills/Docs): TASK-014, TASK-015, TASK-016

## Notes
- **Parallelization**: Within Phase 2, all audio scripts can be developed in parallel after TASK-001. Within Phase 3, TASK-010 and TASK-011 can run parallel to TASK-008/009.
- **Critical path**: TASK-001 → TASK-008 → TASK-009 → TASK-013 → TASK-015 → TASK-016
