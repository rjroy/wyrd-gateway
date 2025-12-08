---
version: 1.0.0
status: Approved
created: 2025-12-07
last_updated: 2025-12-07
authored_by:
  - Ronald Roy <gsdwig@gmail.com>
---

# Audio Analysis Plugin Specification

## Executive Summary

The audio-analysis plugin provides Claude Code with the capability to extract musical information from audio files (WAV, MP3, FLAC) and MIDI files. Rather than implementing analysis workflows, this plugin provides **tooling scripts** that Claude can invoke via Bash to obtain structured musical data, enabling informed conversations about music.

The plugin follows a "capabilities-first" design: scripts output structured data to stdout, Claude invokes them as needed, and uses the results to discuss music theory, composition patterns, and production techniques with users.

## User Story

As a **Claude Code user interested in music**, I want Claude to be able to extract musical information from my audio and MIDI files, so that we can have informed discussions about tempo, key, chord progressions, and musical structure without me needing to manually describe these properties.

## Stakeholders

- **Primary**: Musicians, composers, and music enthusiasts using Claude Code
- **Secondary**: Plugin maintainers, future integrators (e.g., music-engine-rowan)
- **Tertiary**: Open-source contributors, educational users learning music theory

## Success Criteria

1. Claude can determine tempo (BPM) within 5 BPM accuracy for tonal music with clear rhythm
2. Claude can identify key signature with >80% accuracy on tonal music test files
3. Claude can extract chord progressions matching manual annotation with >75% agreement
4. Claude can identify structural sections with boundary accuracy within ±4 measures (MIDI) or ±10 seconds (audio)
5. All scripts execute in <30 seconds for files under 10 minutes duration
6. All script outputs are valid JSON parseable by standard JSON libraries

## Functional Requirements

### Audio Analysis

- **REQ-F-1**: Extract tempo/BPM from audio files (WAV, MP3, FLAC, OGG, M4A)
- **REQ-F-2**: Estimate musical key and mode (major/minor) with confidence score
- **REQ-F-3**: Detect beat positions as timestamps
- **REQ-F-4**: Identify structural sections with start/end times
- **REQ-F-5**: Extract chromagram (pitch class distribution over time)
- **REQ-F-6**: Generate mel spectrogram as PNG image for visual inspection
- **REQ-F-7**: Separate audio into harmonic and percussive components
- **REQ-F-8**: Compare two audio files for similarity (tempo, key, chroma)

### MIDI Analysis

- **REQ-F-9**: Parse standard MIDI files (.mid) including multi-track pieces
- **REQ-F-10**: Extract key signatures and detect modulations
- **REQ-F-11**: Identify chord progressions with Roman numeral notation (I-IV-V-I)
- **REQ-F-12**: Detect melodic patterns and recurring motifs
- **REQ-F-13**: Analyze rhythmic structures (time signature, note durations)
- **REQ-F-14**: Calculate voice leading metrics (stepwise motion percentage)
- **REQ-F-15**: Identify structural sections (A-B-A form, verse/chorus)
- **REQ-F-16**: Measure note density and complexity metrics

### Skill Invocation

- **REQ-F-17**: Provide two skills (audio-analyzer, midi-analyzer) describing when/how to use analysis scripts
- **REQ-F-18**: Skills must document available scripts, their arguments, and output formats
- **REQ-F-19**: Skills must include decision guidance mapping question types to appropriate scripts

### Error Handling

- **REQ-F-20**: Return descriptive JSON error for corrupted or invalid files
- **REQ-F-21**: Return error listing supported formats when given unsupported file type
- **REQ-F-22**: For files exceeding 10 minutes, analyze first 10 minutes and include truncation warning
- **REQ-F-23**: For ambiguous key detection (confidence <0.5), return top 2 candidates with scores

## Non-Functional Requirements

- **REQ-NF-1** (Performance): Scripts complete in <30 seconds for files under 10 minutes duration
- **REQ-NF-2** (Usability): All scripts output valid JSON to stdout for easy parsing
- **REQ-NF-3** (Usability): Scripts provide clear error messages to stderr on failure
- **REQ-NF-4** (Portability): Scripts work on Linux (primary), macOS (secondary)
- **REQ-NF-5** (Maintainability): Each script handles one concern (single responsibility)
- **REQ-NF-6** (Extensibility): Plugin structure allows adding new analysis scripts without modifying existing ones
- **REQ-NF-7** (Independence): Plugin operates standalone with no dependencies on other wyrd-gateway plugins
- **REQ-NF-8** (Compatibility): Support Python 3.9 or higher
- **REQ-NF-9** (Reproducibility): Provide pinned dependency versions in requirements.txt
- **REQ-NF-10** (Safety): Validate file paths prevent directory traversal (no `..` escapes)
- **REQ-NF-11** (Resource): Reject files >100MB before processing to prevent resource exhaustion
- **REQ-NF-12** (Data Limits): Chroma output limited to 200 time points; downsample longer files

## Explicit Constraints (DO NOT)

- Do NOT implement analysis workflows or orchestration logic in the plugin
- Do NOT persist analysis results (scripts output to stdout only)
- Do NOT integrate with music-engine-rowan in v1.0 (future scope)
- Do NOT require user configuration or setup beyond Python dependencies
- Do NOT output to files unless explicitly requested via argument (e.g., spectrogram PNG)
- Do NOT bundle audio/MIDI sample files in the plugin

## Technical Context

- **Constraints**:
  - Must be compatible with Python 3.9+ environment
  - Audio analysis must support formats: WAV, MP3, FLAC, OGG, M4A (requires ffmpeg or libsndfile)
  - MIDI analysis must support standard .mid files
- **Integration Points**: Claude Code Bash tool (scripts invoked via command line)
- **Patterns to Respect**:
  - wyrd-gateway plugin structure (`.claude-plugin/plugin.json`, `skills/`, etc.)
  - JSON output format for structured data
  - SKILL.md frontmatter with description field

## Script Interface Requirements

Scripts must follow this interface pattern:

```bash
python script_name.py <file_path> [options]
# Output: JSON to stdout
# Errors: Messages to stderr, non-zero exit code
```

Script organization (number of scripts, consolidation strategy, naming) is deferred to the planning phase.

## Acceptance Tests

1. **Tempo Detection**: Given 120 BPM audio file, tempo script returns `tempo_bpm` between 115-125
2. **Key Detection**: Given C major audio file, key script returns `{key: "C", mode: "major"}` with confidence >0.7
3. **MIDI Chord Analysis**: Given Bach Minuet in G MIDI, chord script identifies I-V progressions in output
4. **Error Handling**: Given nonexistent file, scripts exit non-zero with JSON error to stdout
5. **JSON Output**: All script outputs parse as valid JSON without errors
6. **Skill Guidance**: Skill documentation includes examples mapping "What key is this song?" to appropriate script
7. **Performance**: 5-minute audio file analysis completes in <30 seconds
8. **File Size Limit**: 150MB file returns error without attempting full load

## Open Questions

*All initial questions resolved in v1.0.0:*
- [x] Chroma data limits: Addressed in REQ-NF-12 (200 time points max)
- [x] Confidence threshold: Addressed in REQ-F-23 (<0.5 triggers multi-candidate response)
- [x] Batch processing: Moved to Out of Scope for v1.0

## Out of Scope

- Web interface or GUI
- Real-time audio streaming analysis
- MIDI generation or modification
- Integration with music-engine-rowan (future plugin enhancement)
- Audio format conversion
- Music recommendation or similarity search beyond pairwise comparison
- Batch processing of multiple files in single invocation (v1.0)

---

**Next Phase**: Once approved, use `/spiral-grove:plan-generation` to create technical implementation plan.
