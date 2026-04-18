---
status: approved
created: 2026-04-10
last_reviewed: 2026-04-10
review_trigger: "When a new plugin is added or an existing engine's scope changes significantly"
---

# Vision: Wyrd Gateway

## Identity

Wyrd Gateway is a creative toolkit for Claude Code that treats AI as a thinking partner, not an answer machine. Each plugin addresses a specific failure mode of fluent AI: the Judgment Engine counteracts unearned agreement, the creative engines counteract mode collapse and narrative incoherence, and the infrastructure plugins extend the senses through which AI can perceive and generate.

The project began with a fracture: AI responses that sounded perfect but lacked structural integrity. Everything that followed has been an answer to that fracture, applied to progressively wider creative domains.

## Principles

### 1. Fluency is not value

The foundational insight. Eloquence can mask structural weakness. Typical outputs are not necessarily appropriate outputs. Coherent prose requires sustained narrative logic, not just sentence-level fluency. Every plugin in the gateway exists because something that *sounded right* wasn't *structurally right*, and the fix required explicit craft knowledge rather than better prompting.

### 2. Human judgment stays in the loop

The curator pattern, the two-phase workflow, the concept-approval gate: these are not process overhead. They are the point. The system scaffolds decisions; it does not make them. Creative ownership belongs to the person using the tool. When a workflow removes a decision point, it should be because the decision was mechanical, not because it was inconvenient.

### 3. Constraints enable creativity

Themed universes, structured workflows, craft theory modules: these are not limitations on what the engines can do. They are the structures that make genuine creative diversity possible. A sonnet's form enables the poet. Virelan's sacred industrial metaphors generated imagery for ten songs without repetition. The frame shapes the art.

### 4. Research before building, story before execution

The engines are built on explicit craft theory (what makes lyrics work, how production serves emotion, why character desire drives plot), not on prompting tricks. The creative workflow separates concept development from execution so that musical decisions serve narrative needs, not the other way around. This principle scales: any new domain the gateway enters should begin with "what does the theory say?" before "what should the prompt be?"

### 5. Specialized agents for specialized tasks

A single agent trying to do everything becomes unwieldy. The sub-agent architecture (lyric-writer, production-designer, prose-writer, quality-checker) keeps each context focused on what it needs to know. The reference skill pattern loads theory contextually rather than dumping everything upfront. Modularity is not just an engineering convenience; it directly improves output quality by keeping each agent's context relevant and focused.

## Anti-goals

### The system must not optimize for polish over pressure
The Judgment Engine exists precisely because AI defaults to agreement and completion. Any change that makes the gateway smoother at the cost of making it less rigorous moves in the wrong direction. Friction is signal.

### The system must not replace creative decisions with automation
Removing a decision gate to "streamline the workflow" is removing the reason the workflow exists. The curator pattern, the concept-approval step, the verbalized sampling selection: these are where human authorship happens. Speed is not the metric.

### The system must not grow into a monolith
Each plugin is independently installable. A user who wants only the Judgment Engine should not need the Music Engine. A user who wants only art generation should not need songwriting. The gateway is a collection, not a platform. If coupling between plugins becomes necessary, it should be through shared artifacts (files, formats), not through shared runtime state.

### The system must not chase generality at the expense of craft depth
A plugin that does "everything okay" is less valuable than one that does one domain well. The Music Engine knows Suno formatting rules. The Story Engine knows character desire/fear frameworks. The Judgment Engine knows how to hold tension. Domain expertise is the moat.

## Tension Resolution

When principles conflict, use this table to navigate:

| Tension | Resolution |
|---------|------------|
| Adding a decision gate slows the workflow | Keep the gate. Speed is not the metric; authorship is. Remove only if the decision is genuinely mechanical. |
| A new plugin needs shared infrastructure | Build it as a standalone capability (like art-gen-mcp) that any plugin can use independently, not as shared runtime coupling. |
| A domain lacks explicit craft theory | Research first. Do not build the engine until the theory modules exist. A plugin without domain knowledge is just a prompt wrapper. |
| Verbalized sampling feels excessive for a simple task | VS is for creative divergence points where mode collapse matters. Not every step needs it. Apply at stages where "five variations on the same idea" is a real risk. |
| A plugin's scope wants to expand into an adjacent domain | Ask whether the expansion requires its own craft knowledge. If yes, it's a new plugin. If no (purely mechanical extension), it can stay. |

## The Shape of Growth

The project has grown in three waves, each extending the foundational insight into a new domain:

**Wave 1: Thinking** (Judgment Engine). Counteracting fluent agreement. Pressure-testing ideas. The engine that exists so fluency never replaces judgment again.

**Wave 2: Creating** (Music Engine, Story Engine). Counteracting mode collapse and narrative incoherence. Story-first architecture, verbalized sampling, themed universes. The engines that make AI-assisted creativity work by treating craft as knowledge, not instinct.

**Wave 3: Perceiving and generating** (art-gen-mcp, audio-analysis, entrepreneur). Extending the system's senses. Image generation, audio analysis, prototype rendering. Infrastructure that the creative engines and new workflows can draw on.

Future growth should follow this pattern: identify a domain where fluent AI output masks a structural problem, research the craft theory of that domain, and build a plugin that makes explicit what the default behavior leaves implicit. The gateway grows by naming what the codebase is already trying to say, not by adding features for their own sake.

## Constraints

- Plugins are Claude Code plugins. The gateway does not maintain a separate runtime, backend, or database.
- Each plugin must be independently installable and usable.
- MCP servers (like art-gen-mcp) handle external service integration; plugins handle workflow and craft knowledge.
- Shared fictional universes live in reference files, not in code. Any engine can read them; no engine owns them.
- The project is MIT-licensed and independently maintained. It is not an Anthropic product.
