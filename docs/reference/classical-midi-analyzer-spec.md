# Classical MIDI Analyzer - Project Specification

## Project Goal
Build a tool to analyze classical music MIDI files and extract the musical "DNA" - patterns, structures, and techniques that make them work. This knowledge will inform original MIDI composition for use with Suno AI music generation.

## Context
- User successfully generated music with Suno using Carol of the Bells as reference
- Goal is to write original MIDI files with actual musical understanding rather than guessing
- Classical/public domain music provides clean, well-structured training examples
- Need to understand what makes good music work to create better compositions

## Core Features

### 1. MIDI File Parser
- Read standard MIDI files (.mid)
- Extract tracks, notes, timing, tempo, key signatures
- Handle multi-track classical pieces
- Support batch processing of multiple files

### 2. Musical Analysis Engine
Extract and display:
- **Key Signatures & Modulations**: Identify key changes and how they transition
- **Chord Progressions**: Detect chord sequences and common patterns (I-IV-V, etc.)
- **Melodic Patterns**: Identify recurring motifs and themes
- **Rhythmic Structures**: Analyze note durations, time signatures, patterns
- **Voice Leading**: How individual voices/parts move between chords
- **Note Density**: Notes per measure, complexity metrics
- **Harmonic Analysis**: Intervals, consonance/dissonance patterns
- **Structural Sections**: Identify verses, choruses, bridges, repetitions

### 3. Pattern Database
- Store commonly found patterns from analyzed pieces
- Tag patterns by composer, era, style
- Allow searching/filtering of patterns
- Compare patterns across different pieces

### 4. Visualization & Export
- Generate readable summaries of musical structure
- Visual representations of chord progressions
- Export analysis as JSON/YAML for programmatic use
- Highlight interesting/unusual techniques

### 5. Composition Assistant (Future)
- Suggest chord progressions based on analyzed patterns
- Generate MIDI variations using learned structures
- Validate user-created MIDI against classical theory rules

## Technical Stack Recommendations

### Language: Python
**Core Libraries:**
- `mido` - MIDI file parsing and manipulation
- `music21` - Advanced music theory analysis (key detection, chord analysis)
- `numpy` - Numerical analysis of patterns
- `matplotlib` or `plotly` - Visualization (optional)

**Storage:**
- SQLite or JSON files for pattern database
- File-based for simplicity initially

### Project Structure
```
classical-midi-analyzer/
├── src/
│   ├── parser.py          # MIDI file parsing
│   ├── analyzer.py        # Musical analysis logic
│   ├── patterns.py        # Pattern extraction and storage
│   ├── visualizer.py      # Output formatting and visualization
│   └── cli.py             # Command-line interface
├── data/
│   ├── midi/              # Input MIDI files
│   ├── analyses/          # Generated analysis outputs
│   └── patterns.db        # Pattern database
├── tests/
│   └── test_*.py          # Unit tests
├── requirements.txt
└── README.md
```

## User Interface

### CLI Commands
```bash
# Analyze single file
analyzer analyze path/to/piece.mid

# Analyze directory
analyzer analyze-batch path/to/midi_folder/

# Show analysis summary
analyzer show piece.mid

# Export analysis as JSON
analyzer export piece.mid --format json

# Search pattern database
analyzer search --progression "I-IV-V"

# Compare multiple pieces
analyzer compare piece1.mid piece2.mid piece3.mid
```

### Output Format Example
```
=== Analysis: Bach - Minuet in G Major ===

Key: G Major
Tempo: 120 BPM
Time Signature: 3/4
Duration: 1:23

Chord Progression:
  Measures 1-4:   G - D - G - D (I - V - I - V)
  Measures 5-8:   Em - Am - D - G (vi - ii - V - I)
  
Melodic Patterns:
  - Ascending scale pattern (m. 1-2)
  - Arpeggiated tonic chord (m. 5)
  - Sequence repetition +2 semitones (m. 9-12)

Voice Leading:
  - Soprano: Stepwise motion 78% of transitions
  - Bass: Mostly root position, some inversions

Structural Analysis:
  A Section: Measures 1-8 (G Major)
  B Section: Measures 9-16 (D Major - modulation)
  A' Section: Measures 17-24 (G Major return)

Notable Techniques:
  - Perfect cadence in measure 8
  - Secondary dominant (V/V) in measure 10
  - Pedal point in bass (m. 13-16)
```

## Data Sources

### MIDI File Sources
- **MuseScore** - Large community library with quality transcriptions
- **ClassicalArchives** - Professional classical MIDI library
- **IMSLP (Petrucci Music Library)** - Public domain sheet music (can convert)
- **KernScores** - Academic music database

### Starting Repertoire Suggestions
**Simple/Structured:**
- Bach: Minuets, Inventions
- Mozart: Early piano sonatas
- Handel: Simple pieces

**Medium Complexity:**
- Beethoven: Für Elise, Moonlight Sonata
- Chopin: Preludes
- Schubert: Moments Musicaux

**Reference for Suno:**
- Christmas carols (proven success with Carol of the Bells)
- Hymns and folk songs
- Short classical pieces with clear motifs

## Development Phases

### Phase 1: MVP (Start Here)
- Basic MIDI parsing with mido
- Extract key signature, tempo, note sequences
- Simple chord detection
- Text-based output of analysis
- Single file processing

### Phase 2: Enhanced Analysis
- Integration with music21 for advanced theory
- Pattern extraction and storage
- Batch processing
- Comparison features

### Phase 3: Composition Tools
- Pattern-based MIDI generation
- Variation creator
- Theory validation

### Phase 4: Polish
- Better visualization
- Web interface (optional)
- Export to various formats
- Integration with Suno workflow

## Success Criteria
1. Can analyze a Bach Minuet and identify the chord progression accurately
2. Can extract and describe melodic motifs
3. Can compare patterns across multiple pieces
4. Generates actionable insights for composing original MIDI
5. User can apply learned patterns to create new compositions for Suno

## Integration with Existing Workflow
1. Analyze classical MIDI → Learn patterns
2. Write original MIDI using learned structures
3. Feed MIDI + production prompts to Suno
4. Iterate based on output quality

## Notes
- Focus on analysis that directly helps composition (not just academic theory)
- Keep it practical - output should guide MIDI writing decisions
- Start simple, add complexity as needed
- Public domain focus avoids copyright issues
- Classical music's structured nature makes it ideal for pattern learning

## Next Steps for Claude Code
1. Set up Python project structure
2. Install mido and music21
3. Implement basic MIDI parser
4. Test with a simple Bach piece
5. Build out analysis functions incrementally
