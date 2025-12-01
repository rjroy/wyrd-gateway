# Verbalized Sampling Integration Strategy for Creative Plugins

> A framework for incorporating distribution-level prompting to unlock creative diversity in AI-assisted workflows

---

## Executive Summary

This document provides guidance for integrating **Verbalized Sampling (VS)** into creative plugin systems. VS is a training-free prompting technique that mitigates mode collapse by asking models to verbalize probability distributions over candidate outputs rather than generating single responses.

**Key Insight**: When asked for a single creative output, LLMs collapse to stereotypical modes. When asked for a *distribution* of outputs with probabilities, they recover the diverse generative capacity learned during pretraining.

---

## 1. Theoretical Foundation

### 1.1 The Mode Collapse Problem

Post-training alignment causes LLMs to favor narrow response sets due to **typicality bias**—the human tendency to prefer familiar, fluent text during annotation. This creates a feedback loop:

```
Human Preference Data → Typicality Bias → Reward Model → Sharpened Distribution → Mode Collapse
```

**Empirical Evidence**: Studies show human raters favor base-model-typical responses 54-62% of the time, independent of correctness.

### 1.2 Why Verbalized Sampling Works

Different prompt types collapse to different modes:

| Prompt Type | Example | Mode Behavior |
|-------------|---------|---------------|
| **Instance-level** | "Write a poem about rain" | Collapses to single most typical response |
| **List-level** | "Write 5 poems about rain" | Collapses to uniform distribution of related items |
| **Distribution-level (VS)** | "Write 5 poems about rain with their probabilities" | Approximates the diverse pretraining distribution |

The explicit request for probabilities triggers the model to represent its full generative distribution rather than outputting the modal sample.

### 1.3 Mathematical Basis

Under RLHF optimization with typicality bias weight α:

```
π*(y|x) ∝ π_ref(y|x)^γ · exp(r_true(x,y)/β)

where γ = 1 + α/β > 1 when α > 0
```

This γ-sharpening compresses probability mass toward typical completions. VS circumvents this by querying the distribution directly rather than sampling from the sharpened policy.

---

## 2. Core Implementation Patterns

### 2.1 Standard VS Prompt Structure

Transform instance-level prompts to distribution-level prompts:

```
# BEFORE (Instance-level)
"Write a short story about a detective"

# AFTER (VS-Standard)
"Generate 5 short stories about a detective, each with its corresponding probability 
of being the most appropriate response. Format as:

Story 1: [content]
Probability: [0.XX]

Story 2: [content]
..."
```

### 2.2 VS Variants

**VS-Standard**: Basic distribution request
```
Generate {k} responses with their corresponding probabilities.
```

**VS-CoT**: Chain-of-thought enhanced
```
Think step-by-step about the different creative directions possible, 
then generate {k} responses with their probabilities.
```

**VS-Multi**: Multi-turn accumulation
```
Turn 1: "Generate {k} responses with probabilities"
Turn 2+: "Generate {k} more different responses with probabilities"
```

### 2.3 Recommended Parameters

| Parameter | Recommended Value | Notes |
|-----------|-------------------|-------|
| k (candidates per call) | 5-10 | Higher k = more diversity but potential quality degradation |
| N (total samples) | 20-50 | Depends on use case; creative tasks benefit from larger N |
| Probability format | Decimal (0.XX) | More precise than percentages |
| Temperature | 0.8-1.2 | Can combine with VS for compounding diversity effects |

---

## 3. Plugin Architecture Integration

### 3.1 Plugin Theory Definition Schema

Each creative plugin should define:

```yaml
plugin:
  name: "creative-writing-vs"
  version: "1.0"
  
theory:
  diversity_strategy: "verbalized_sampling"
  mode_collapse_mitigation: true
  
  # Core VS configuration
  vs_config:
    default_k: 5
    max_k: 10
    probability_format: "decimal"
    enable_cot: true
    enable_multi_turn: false
    
  # Diversity tuning
  diversity_tuning:
    enabled: true
    default_threshold: 1.0
    min_threshold: 0.001
    
  # Quality-diversity tradeoff
  tradeoff:
    prioritize: "balanced"  # Options: diversity, quality, balanced
    quality_floor: 0.6
```

### 3.2 Logical Direction Framework

Define transformation rules for converting standard prompts to VS prompts:

```yaml
logical_directions:
  - name: "instance_to_distribution"
    description: "Convert single-output requests to distribution requests"
    trigger_patterns:
      - "write a {type}"
      - "create a {type}"
      - "generate a {type}"
    transformation:
      prepend: ""
      append: |
        Generate {k} variations with their corresponding probabilities of being 
        the most fitting response. Each variation should explore a different 
        creative direction.
      format_instruction: |
        Format each response as:
        
        Response {n}:
        [content]
        Probability: [0.XX]
        
  - name: "enhance_diversity"
    description: "Apply when user explicitly requests variety/diversity"
    trigger_patterns:
      - "diverse"
      - "varied"
      - "different approaches"
      - "multiple options"
    transformation:
      use_variant: "VS-CoT"
      k_multiplier: 1.5
      
  - name: "max_creativity"
    description: "Maximum diversity mode for brainstorming"
    trigger_patterns:
      - "brainstorm"
      - "explore possibilities"
      - "all options"
    transformation:
      use_variant: "VS-Multi"
      probability_threshold: 0.01
      turns: 3
```

### 3.3 Output Processing Pipeline

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│ User Request    │────▶│ VS Transformation │────▶│ LLM Generation  │
└─────────────────┘     └──────────────────┘     └────────┬────────┘
                                                          │
                                                          ▼
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│ Final Output    │◀────│ Selection Logic  │◀────│ Parse & Extract │
└─────────────────┘     └──────────────────┘     └─────────────────┘
```

**Parse & Extract Module**:
- Extract individual responses from structured output
- Parse probability values
- Validate probability distribution (should roughly sum to 1.0)

**Selection Logic Options**:
1. **Probability-weighted**: Sample based on verbalized probabilities
2. **Top-k presentation**: Show top k highest-probability options to user
3. **Diversity-first**: Present in order of uniqueness
4. **User choice**: Present all options for user selection

---

## 4. Task-Specific Configurations

### 4.1 Creative Writing (Stories, Poems, Articles)

```yaml
creative_writing:
  vs_variant: "VS-CoT"
  k: 5
  
  prompt_template: |
    Consider different narrative approaches, tones, and structural choices.
    Then generate {k} distinct {content_type} with their probabilities.
    
    Each should explore a genuinely different creative direction—not just 
    surface-level variations.
    
    Topic: {user_topic}
    
  diversity_dimensions:
    - narrative_voice
    - structural_approach
    - emotional_tone
    - thematic_focus
    - stylistic_register
    
  quality_rubric:
    - coherence
    - originality
    - engagement
    - craft
```

**Expected Improvement**: 1.6-2.1× diversity increase over direct prompting

### 4.2 Dialogue & Character Voice

```yaml
dialogue_generation:
  vs_variant: "VS-Standard"
  k: 5
  
  prompt_template: |
    Generate {k} possible dialogue responses for {character} in this situation,
    with probabilities reflecting how likely each response fits the character
    and context.
    
    Context: {context}
    Character Profile: {character_profile}
    
  diversity_dimensions:
    - response_strategy
    - emotional_state
    - verbal_style
    - subtext
    
  selection_strategy: "probability_weighted"
```

### 4.3 Ideation & Brainstorming

```yaml
brainstorming:
  vs_variant: "VS-Multi"
  k: 10
  turns: 3
  
  prompt_template: |
    Generate {k} creative ideas for {topic}, each with a probability 
    reflecting how conventional vs. innovative it is.
    
    Include a mix of:
    - Safe, proven approaches (higher probability)
    - Moderate innovations (medium probability)  
    - Bold, unconventional ideas (lower probability)
    
  diversity_tuning:
    threshold: 0.05  # Include ideas down to 5% probability
    
  turn_prompts:
    - "Generate {k} initial ideas with probabilities"
    - "Generate {k} more ideas that are distinctly different from the previous ones"
    - "Generate {k} 'wild card' ideas with probabilities below 0.1"
```

### 4.4 Code Generation

```yaml
code_generation:
  vs_variant: "VS-CoT"
  k: 3  # Lower k for code due to complexity
  
  prompt_template: |
    Think through different implementation approaches, then generate {k} 
    solutions with their probabilities.
    
    Consider variations in:
    - Algorithm choice
    - Design patterns
    - Performance vs. readability tradeoffs
    - Library/framework usage
    
    Task: {coding_task}
    
  quality_requirements:
    - must_compile: true
    - test_coverage: optional
```

---

## 5. Diversity Tuning System

### 5.1 Probability Threshold Control

VS uniquely enables runtime diversity tuning through probability thresholds:

```
Low threshold (0.001) → High diversity (include rare/unusual responses)
High threshold (1.0)   → Standard diversity (all responses considered)
```

**Prompt Modification**:
```
Generate {k} responses with probabilities below {threshold}.
```

### 5.2 Adaptive Tuning Logic

```python
# Pseudocode for adaptive diversity tuning
def calculate_threshold(context):
    base_threshold = 1.0
    
    # Adjust based on task type
    if context.task_type == "brainstorming":
        base_threshold *= 0.1  # More diversity
    elif context.task_type == "professional_writing":
        base_threshold *= 0.5  # Moderate diversity
        
    # Adjust based on user preference
    if context.user_prefers_creativity:
        base_threshold *= 0.5
        
    # Adjust based on iteration
    if context.iteration > 1:
        base_threshold *= 0.7  # Increase diversity on retries
        
    return max(base_threshold, 0.001)
```

### 5.3 User-Facing Diversity Controls

Expose diversity as a user-configurable parameter:

```yaml
user_controls:
  creativity_slider:
    label: "Creative Range"
    min: 1   # Conservative
    max: 10  # Experimental
    default: 5
    
    mapping:
      1-3:   { threshold: 0.5, k: 3 }
      4-6:   { threshold: 0.2, k: 5 }
      7-8:   { threshold: 0.05, k: 7 }
      9-10:  { threshold: 0.01, k: 10, variant: "VS-Multi" }
```

---

## 6. Quality Preservation Strategies

### 6.1 The Quality-Diversity Tradeoff

VS improves diversity without sacrificing quality when implemented correctly:

```
┌────────────────────────────────────────────────────────────────┐
│  Quality                                                       │
│    ▲                                                           │
│    │         ★ VS-CoT (Pareto optimal)                        │
│    │      ★ VS-Multi                                          │
│    │   ★ VS-Standard                                          │
│    │  ○ Direct                                                 │
│    │ ○ Sequence                                                │
│    │○ CoT                                                      │
│    └──────────────────────────────────────────▶ Diversity     │
└────────────────────────────────────────────────────────────────┘
```

### 6.2 Quality Safeguards

```yaml
quality_safeguards:
  # Minimum quality threshold for inclusion
  min_quality_score: 0.6
  
  # Automatic quality evaluation
  quality_check:
    enabled: true
    method: "llm_judge"
    criteria:
      - coherence
      - relevance
      - completeness
      
  # Fallback to direct prompting if VS quality degrades
  fallback:
    enabled: true
    trigger: "average_quality < 0.5"
    action: "use_direct_prompting"
    
  # Post-generation filtering
  filtering:
    remove_duplicates: true
    remove_low_probability: false  # Keep for diversity
    remove_off_topic: true
```

### 6.3 Model Capability Considerations

VS benefits scale with model capability:

| Model Size | VS Benefit | Recommended Config |
|------------|------------|-------------------|
| Small (<10B) | Moderate | VS-Standard, k=3-5 |
| Medium (10-70B) | Good | VS-Standard/CoT, k=5-7 |
| Large (>70B) | Excellent | VS-CoT/Multi, k=5-10 |
| Reasoning models | Best | VS-Multi, k=10+ |

---

## 7. Implementation Checklist

### 7.1 Core Integration Steps

- [ ] **Prompt Transformation Layer**
  - [ ] Implement instance-to-distribution prompt conversion
  - [ ] Add probability format instructions
  - [ ] Support all VS variants (Standard, CoT, Multi)

- [ ] **Output Parsing**
  - [ ] Extract individual responses from structured output
  - [ ] Parse probability values
  - [ ] Handle malformed outputs gracefully

- [ ] **Selection/Presentation Logic**
  - [ ] Implement probability-weighted selection
  - [ ] Support user choice mode
  - [ ] Enable diversity-first ordering

- [ ] **Configuration System**
  - [ ] Plugin-level VS configuration
  - [ ] Task-specific overrides
  - [ ] User-facing diversity controls

### 7.2 Testing & Validation

- [ ] **Diversity Metrics**
  - [ ] Implement semantic diversity scoring (1 - mean pairwise cosine similarity)
  - [ ] Track lexical diversity (ROUGE-L)
  - [ ] Compare against direct prompting baseline

- [ ] **Quality Metrics**
  - [ ] LLM-as-judge evaluation
  - [ ] Task-specific rubrics
  - [ ] User satisfaction tracking

- [ ] **A/B Testing**
  - [ ] Compare VS variants against direct prompting
  - [ ] Measure diversity-quality tradeoff
  - [ ] Optimize k and threshold parameters

---

## 8. Example Prompt Templates

### 8.1 General Creative Task

```
You are generating diverse creative options. Consider multiple approaches 
before producing your response.

Task: {task_description}

Generate {k} distinct responses, each with its probability of being the 
most appropriate choice. Ensure genuine variety across:
- Approach/strategy
- Tone/style  
- Structure/format
- Perspective/angle

Format each response as:

---
Response {n}:
{content}

Probability: {0.XX}
Rationale: Brief explanation of this approach's strengths
---

Probabilities should roughly sum to 1.0 and reflect the relative 
appropriateness of each response for the task.
```

### 8.2 VS-CoT Template

```
Task: {task_description}

Step 1: Consider the creative dimensions
Think about the different directions this task could take:
- What tones are possible? (serious, playful, nostalgic, etc.)
- What structures could work? (linear, fragmented, circular, etc.)
- What perspectives are available? (first person, omniscient, etc.)
- What themes could be emphasized?

Step 2: Generate diverse responses
Based on your analysis, generate {k} distinct {content_type} that each 
explore a different combination of creative choices.

For each response, provide:
1. The creative work itself
2. A probability (0.XX) reflecting how well it fits the task
3. Brief notes on the creative choices made

Format:
[Response {n}]
{content}

Probability: 0.XX
Creative choices: {brief description}
```

### 8.3 Diversity Tuned Template

```
Generate {k} responses with probabilities below {threshold}.

This means you should include less conventional, more experimental 
approaches that might not be the "obvious" choice but could offer 
unique value.

Task: {task_description}

Include responses that explore:
- Unconventional angles
- Unexpected tones
- Experimental structures
- Minority perspectives

Each response should still be high quality and relevant—just not 
the typical/expected approach.
```

---

## 9. Monitoring & Iteration

### 9.1 Key Metrics to Track

```yaml
metrics:
  diversity:
    - semantic_diversity_score  # 1 - mean pairwise similarity
    - unique_approaches_count
    - probability_distribution_entropy
    
  quality:
    - average_quality_score
    - min_quality_score
    - user_selection_rate
    
  efficiency:
    - tokens_per_useful_output
    - generation_latency
    - retry_rate
    
  user_experience:
    - selection_time
    - satisfaction_rating
    - diversity_slider_usage
```

### 9.2 Continuous Improvement Loop

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│ Generate     │────▶│ Measure      │────▶│ Analyze      │
│ with VS      │     │ Metrics      │     │ Results      │
└──────────────┘     └──────────────┘     └──────┬───────┘
       ▲                                         │
       │         ┌──────────────┐                │
       └─────────│ Adjust       │◀───────────────┘
                 │ Parameters   │
                 └──────────────┘
```

---

## 10. References & Further Reading

- Zhang et al. (2025). "Verbalized Sampling: How to Mitigate Mode Collapse and Unlock LLM Diversity" - arXiv:2510.01171
- Code repository: https://github.com/CHATS-lab/verbalize-sampling

### Key Findings from Research

| Task | Diversity Improvement | Quality Impact |
|------|----------------------|----------------|
| Creative Writing | 1.6-2.1× | Maintained or improved |
| Dialogue Simulation | Closer to human distribution | More realistic |
| Open-ended QA | 67-71% coverage (vs 8-10% direct) | Precision maintained |
| Synthetic Data | Improved downstream performance | N/A |

### Emergent Scaling Properties

- Larger models benefit more from VS
- VS-CoT and VS-Multi overcome "cognitive burden" in larger models
- Reasoning models (o3, R1) show strongest VS benefits

---

## Appendix A: Quick Reference Card

### Prompt Conversion Cheat Sheet

| Original | VS-Standard | VS-CoT |
|----------|-------------|--------|
| "Write a poem" | "Write 5 poems with probabilities" | "Consider different poetic approaches, then write 5 poems with probabilities" |
| "Generate an idea" | "Generate 5 ideas with probabilities" | "Think through the possibility space, then generate 5 ideas with probabilities" |
| "Create a story" | "Create 5 stories with probabilities" | "Explore different narrative directions, then create 5 stories with probabilities" |

### Parameter Quick Guide

| Scenario | k | Variant | Threshold |
|----------|---|---------|-----------|
| Standard task | 5 | Standard | 1.0 |
| Creative brainstorm | 10 | Multi | 0.05 |
| Professional writing | 3 | CoT | 0.3 |
| Code generation | 3 | CoT | 0.5 |
| Maximum diversity | 10 | Multi (3 turns) | 0.01 |

---

*Document Version: 1.0*  
*Based on: Verbalized Sampling research (Zhang et al., 2025)*  
*For: Claude Code Creative Plugin Integration*
