---
description: Research on Claude Agent SDK + WebSocket streaming patterns
download_date: 2025-12-13
---

# Claude Agent SDK + WebSocket Streaming Patterns

Research conducted to validate technical decisions for Adventure Engine interface architecture.

## Key Finding: Existing Implementation Exists

**[claude-agent-server](https://github.com/dzhng/claude-agent-server)** by @dzhng is essentially what we're building—a WebSocket server wrapping the Claude Agent SDK for real-time bidirectional communication.

### Their Architecture

```
Client Library (@dzhng/claude-agent)
    ↓ WebSocket
WebSocket Server (message-handler.ts)
    ↓ SDK query()
Claude Agent SDK
```

### Their Message Format

**Client → Server:**
```json
{
  "type": "user_message",
  "data": {
    "type": "user",
    "session_id": "your-id",
    "message": { "role": "user", "content": "..." }
  }
}
```

**Server → Client:**
- `"type": "connected"` - connection established
- `"type": "sdk_message"` - agent output (streaming chunks)
- `"type": "error"` - error notifications

### Their Limitations (We Should Avoid)

1. **Single connection only** - rejects new clients while one is active
2. **No persistent sessions** - session state doesn't survive reconnection
3. **Configuration via separate HTTP endpoint** - must POST to `/config` before WebSocket works

## Official SDK Guidance

### Streaming Mode is Recommended

From [platform.claude.com/docs/en/agent-sdk/streaming-vs-single-mode](https://platform.claude.com/docs/en/agent-sdk/streaming-vs-single-mode):

> Streaming input mode is the **preferred** way to use the Claude Agent SDK. It provides full access to the agent's capabilities and enables rich, interactive experiences.

### The Async Generator Pattern

The SDK uses an async generator that yields `SDKMessage` objects:

```typescript
async function* generateMessages() {
  yield {
    type: "user" as const,
    message: {
      role: "user" as const,
      content: "Player action here"
    }
  };
}

for await (const message of query({
  prompt: generateMessages(),
  options: { /* ... */ }
})) {
  // Forward to WebSocket client
  ws.send(JSON.stringify(message));
}
```

### Message Types to Handle

From SDK docs, the generator yields these types:
- `SDKAssistantMessage` - Claude's response
- `SDKPartialAssistantMessage` - Streaming chunks (when `includePartialMessages: true`)
- `SDKResultMessage` - Final result with usage stats
- `SDKSystemMessage` - System info (init, compact boundary)

## Official Demo Applications

**[anthropics/claude-agent-sdk-demos](https://github.com/anthropics/claude-agent-sdk-demos)** contains 6 demos:

| Demo | Relevance |
|------|-----------|
| Simple Chat App | Most relevant - chat interface |
| Research Agent | Multi-agent patterns |
| Email Agent | Tool integration |
| Hello World | Basic patterns |

**Note:** These are explicitly "local development only" and "NOT intended for production deployment or scale."

## Validated Patterns

### Our Plan Aligns With Best Practices

| Our Decision | Validation |
|--------------|------------|
| Async generator → WebSocket | Same pattern as claude-agent-server |
| JSON messages with `type` field | Same approach as existing impl |
| `includePartialMessages: true` for streaming | Confirmed in SDK docs |
| Session IDs for continuity | Used by existing impl and SDK's `resume` option |
| Input queue for race conditions | Existing impl uses "message queue" pattern |

### Our Plan Improves On Existing Work

| Improvement | Rationale |
|-------------|-----------|
| Multiple sessions supported | Single-user but can have multiple adventures |
| Persistent state across reconnection | Existing impl loses state |
| Filesystem state persistence | Existing impl is ephemeral |
| Integrated configuration | No separate HTTP config step |

## Lessons From Existing Implementations

### From claude-agent-server

1. **Message queue is essential** - Buffer inputs during Claude processing
2. **Interrupt mechanism needed** - Allow canceling ongoing generation
3. **Single WebSocket per session** - Don't multiplex sessions on one connection

### From SDK Documentation

1. **Streaming mode for interactivity** - Single message mode is for batch/stateless
2. **Use `resume` for session continuity** - Better than manual history management
3. **`includePartialMessages` for real-time UX** - Required for typewriter effect

### From Anthropic Engineering Blog

1. **Feedback loop pattern** - "gather context → take action → verify → repeat"
2. **Start simple** - Agentic search before semantic search complexity
3. **Tool design matters** - Tools should represent primary, frequent actions

## Open Questions Remaining

1. **Context window management** - How to handle very long adventures?
   - SDK has automatic compaction (see `SDKCompactBoundaryMessage`)
   - May need to track and expose to user

2. **Interrupt handling** - How to cleanly interrupt Claude mid-generation?
   - Existing impl supports this
   - SDK's `Query.interrupt()` method available in streaming mode

3. **Error recovery** - What happens if SDK crashes mid-response?
   - Need to handle partial state gracefully
   - May need to implement checkpointing

## Sources

- [Claude Agent SDK TypeScript Docs](https://platform.claude.com/docs/en/agent-sdk/typescript)
- [Streaming vs Single Mode](https://platform.claude.com/docs/en/agent-sdk/streaming-vs-single-mode)
- [claude-agent-server](https://github.com/dzhng/claude-agent-server)
- [Official SDK Demos](https://github.com/anthropics/claude-agent-sdk-demos)
- [Building Agents with Claude Agent SDK](https://www.anthropic.com/engineering/building-agents-with-the-claude-agent-sdk)
