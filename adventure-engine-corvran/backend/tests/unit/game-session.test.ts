// Game Session Tests
// Unit tests for input queuing, message protocol, and state updates

import { describe, test, expect, beforeEach, afterEach, mock } from "bun:test";
import { mkdir, rm } from "node:fs/promises";
import type { WSContext } from "hono/ws";
import type { ServerMessage } from "../../src/types/protocol";

const TEST_ADVENTURES_DIR = "./test-game-sessions";
const TEST_PROJECT_DIR = "./test-project";

// Set environment variables before importing modules that use them
process.env.ADVENTURES_DIR = TEST_ADVENTURES_DIR;
process.env.PROJECT_DIR = TEST_PROJECT_DIR;
process.env.MOCK_SDK = "true";

// Import after setting env var - use type imports for proper typing
import type { GameSession as GameSessionType } from "../../src/game-session";
import type { AdventureStateManager as AdventureStateManagerType } from "../../src/adventure-state";

const { GameSession } = (await import("../../src/game-session")) as {
  GameSession: typeof GameSessionType;
};
const { AdventureStateManager } = (await import("../../src/adventure-state")) as {
  AdventureStateManager: typeof AdventureStateManagerType;
};

// Mock WebSocket context for testing
function createMockWS(): {
  ws: WSContext;
  messages: ServerMessage[];
} {
  const messages: ServerMessage[] = [];

  const ws = {
    send: mock((data: string) => {
      const message = JSON.parse(data) as ServerMessage;
      messages.push(message);
    }),
    close: mock(() => {}),
    // Add minimal WSContext properties
    readyState: 1, // OPEN
  } as unknown as WSContext;

  return { ws, messages };
}

describe("GameSession", () => {
  let stateManager: InstanceType<typeof AdventureStateManager>;
  let adventureId: string;
  let sessionToken: string;

  beforeEach(async () => {
    // Clean test directories before each test
    await rm(TEST_ADVENTURES_DIR, { recursive: true, force: true });
    await rm(TEST_PROJECT_DIR, { recursive: true, force: true });
    await mkdir(TEST_ADVENTURES_DIR, { recursive: true });
    await mkdir(TEST_PROJECT_DIR, { recursive: true });

    // Create a test adventure
    stateManager = new AdventureStateManager(TEST_ADVENTURES_DIR);
    const state = await stateManager.create();
    adventureId = state.id;
    sessionToken = state.sessionToken;
  });

  afterEach(async () => {
    // Clean up after each test
    await rm(TEST_ADVENTURES_DIR, { recursive: true, force: true });
    await rm(TEST_PROJECT_DIR, { recursive: true, force: true });
  });

  describe("initialize()", () => {
    test("successfully initializes with valid credentials", async () => {
      const { ws } = createMockWS();
      const session = new GameSession(ws);

      const result = await session.initialize(adventureId, sessionToken);

      expect(result.success).toBe(true);
      expect(result.error).toBeUndefined();
      expect(session.getState()).not.toBeNull();
    });

    test("fails with invalid session token", async () => {
      const { ws } = createMockWS();
      const session = new GameSession(ws);

      const result = await session.initialize(adventureId, "invalid-token");

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
      expect(result.error).toContain("Invalid session token");
    });

    test("fails with non-existent adventure ID", async () => {
      const { ws } = createMockWS();
      const fakeId = "non-existent-adventure";
      const session = new GameSession(ws);

      const result = await session.initialize(fakeId, sessionToken);

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
      expect(result.error).toContain("not found");
    });
  });

  describe("handleInput() - Queue Management", () => {
    test("processes single input correctly", async () => {
      const { ws, messages } = createMockWS();
      const session = new GameSession(ws);
      await session.initialize(adventureId, sessionToken);

      await session.handleInput("Look around");

      // Should have: start, multiple chunks, end
      expect(messages.length).toBeGreaterThan(2);

      const startMsg = messages[0];
      expect(startMsg.type).toBe("gm_response_start");

      const endMsg = messages[messages.length - 1];
      expect(endMsg.type).toBe("gm_response_end");

      // Check that messageId is consistent
      if (startMsg.type === "gm_response_start") {
        const messageId = startMsg.payload.messageId;
        expect(endMsg.type === "gm_response_end" && endMsg.payload.messageId).toBe(messageId);
      }
    });

    test("queues multiple rapid inputs", async () => {
      const { ws } = createMockWS();
      const session = new GameSession(ws);
      await session.initialize(adventureId, sessionToken);

      // Send multiple inputs rapidly without awaiting
      const promises = [
        session.handleInput("First input"),
        session.handleInput("Second input"),
        session.handleInput("Third input"),
      ];

      // Queue should grow temporarily
      expect(session.getQueueLength()).toBeGreaterThanOrEqual(0);

      // Wait for all to complete
      await Promise.all(promises);

      // Queue should be empty after processing
      expect(session.getQueueLength()).toBe(0);
      expect(session.getIsProcessing()).toBe(false);
    });

    test("processes queued inputs sequentially", async () => {
      const { ws, messages } = createMockWS();
      const session = new GameSession(ws);
      await session.initialize(adventureId, sessionToken);

      // Send inputs rapidly
      await Promise.all([
        session.handleInput("Input 1"),
        session.handleInput("Input 2"),
        session.handleInput("Input 3"),
      ]);

      // Count response cycles (start/end pairs)
      const startMessages = messages.filter((m) => m.type === "gm_response_start");
      const endMessages = messages.filter((m) => m.type === "gm_response_end");

      expect(startMessages.length).toBe(3);
      expect(endMessages.length).toBe(3);
    });

    test("does not drop inputs during concurrent processing", async () => {
      const { ws } = createMockWS();
      const session = new GameSession(ws);
      await session.initialize(adventureId, sessionToken);

      const inputs = Array.from({ length: 10 }, (_, i) => `Input ${i + 1}`);

      // Send all inputs concurrently
      await Promise.all(inputs.map((input) => session.handleInput(input)));

      // Check history has all 10 player inputs and 10 GM responses
      const history = session.getHistory();
      expect(history.entries.length).toBe(20); // 10 player + 10 GM

      const playerInputs = history.entries.filter((e) => e.type === "player_input");
      expect(playerInputs.length).toBe(10);

      const gmResponses = history.entries.filter((e) => e.type === "gm_response");
      expect(gmResponses.length).toBe(10);
    });
  });

  describe("Message Protocol", () => {
    test("sends gm_response_start with messageId", async () => {
      const { ws, messages } = createMockWS();
      const session = new GameSession(ws);
      await session.initialize(adventureId, sessionToken);

      await session.handleInput("Test input");

      const startMsg = messages[0];
      expect(startMsg.type).toBe("gm_response_start");
      expect(startMsg.type === "gm_response_start" && startMsg.payload.messageId).toBeDefined();
    });

    test("sends gm_response_chunk messages during streaming", async () => {
      const { ws, messages } = createMockWS();
      const session = new GameSession(ws);
      await session.initialize(adventureId, sessionToken);

      await session.handleInput("Test input");

      const chunkMessages = messages.filter((m) => m.type === "gm_response_chunk");
      expect(chunkMessages.length).toBeGreaterThan(0);

      // Check that each chunk has messageId and text
      for (const msg of chunkMessages) {
        expect(msg.type === "gm_response_chunk" && msg.payload.messageId).toBeDefined();
        expect(msg.type === "gm_response_chunk" && msg.payload.text).toBeDefined();
        expect(msg.type === "gm_response_chunk" && msg.payload.text.length).toBeGreaterThan(0);
      }
    });

    test("sends gm_response_end with same messageId", async () => {
      const { ws, messages } = createMockWS();
      const session = new GameSession(ws);
      await session.initialize(adventureId, sessionToken);

      await session.handleInput("Test input");

      const startMsg = messages[0];
      const endMsg = messages[messages.length - 1];

      expect(startMsg.type).toBe("gm_response_start");
      expect(endMsg.type).toBe("gm_response_end");

      if (startMsg.type === "gm_response_start" && endMsg.type === "gm_response_end") {
        expect(startMsg.payload.messageId).toBe(endMsg.payload.messageId);
      }
    });

    test("chunks reconstruct full response", async () => {
      const { ws, messages } = createMockWS();
      const session = new GameSession(ws);
      await session.initialize(adventureId, sessionToken);

      const inputText = "Describe the room";
      await session.handleInput(inputText);

      // Extract chunks and reconstruct
      const chunkMessages = messages.filter((m) => m.type === "gm_response_chunk");
      const reconstructed = chunkMessages
        .map((m) => (m.type === "gm_response_chunk" ? m.payload.text : ""))
        .join("");

      // Should contain the input acknowledgment
      expect(reconstructed).toContain(inputText);
      expect(reconstructed.length).toBeGreaterThan(0);

      // Check that history matches
      const history = session.getHistory();
      const gmResponse = history.entries.find((e) => e.type === "gm_response");
      expect(gmResponse?.content).toBe(reconstructed);
    });
  });

  describe("State Updates", () => {
    test("appends player input to history", async () => {
      const { ws } = createMockWS();
      const session = new GameSession(ws);
      await session.initialize(adventureId, sessionToken);

      const inputText = "Search the chest";
      await session.handleInput(inputText);

      const history = session.getHistory();
      const playerEntry = history.entries.find((e) => e.type === "player_input");

      expect(playerEntry).toBeDefined();
      expect(playerEntry?.content).toBe(inputText);
      expect(playerEntry?.timestamp).toBeDefined();
    });

    test("appends GM response to history", async () => {
      const { ws } = createMockWS();
      const session = new GameSession(ws);
      await session.initialize(adventureId, sessionToken);

      await session.handleInput("Test input");

      const history = session.getHistory();
      const gmEntry = history.entries.find((e) => e.type === "gm_response");

      expect(gmEntry).toBeDefined();
      expect(gmEntry?.content).toBeDefined();
      expect(gmEntry?.timestamp).toBeDefined();
    });

    test("updates scene description after response", async () => {
      const { ws } = createMockWS();
      const session = new GameSession(ws);
      await session.initialize(adventureId, sessionToken);

      const initialScene = session.getState()?.currentScene.description;
      await session.handleInput("Look around");

      const updatedScene = session.getState()?.currentScene.description;

      expect(updatedScene).not.toBe(initialScene);
      expect(updatedScene).toBeDefined();
    });

    test("maintains history order across multiple inputs", async () => {
      const { ws } = createMockWS();
      const session = new GameSession(ws);
      await session.initialize(adventureId, sessionToken);

      await session.handleInput("First");
      await session.handleInput("Second");
      await session.handleInput("Third");

      const history = session.getHistory();

      // Should have 6 entries (3 player + 3 GM)
      expect(history.entries.length).toBe(6);

      // Check alternating pattern: player, GM, player, GM, player, GM
      expect(history.entries[0].type).toBe("player_input");
      expect(history.entries[1].type).toBe("gm_response");
      expect(history.entries[2].type).toBe("player_input");
      expect(history.entries[3].type).toBe("gm_response");
      expect(history.entries[4].type).toBe("player_input");
      expect(history.entries[5].type).toBe("gm_response");

      // Check content order
      expect(history.entries[0].content).toBe("First");
      expect(history.entries[2].content).toBe("Second");
      expect(history.entries[4].content).toBe("Third");
    });
  });

  describe("Error Handling", () => {
    test("sends error message on processing failure", async () => {
      const { ws, messages } = createMockWS();

      // Create session with invalid adventure to force an error
      const session = new GameSession(ws);

      // Try to handle input without initializing
      await session.handleInput("This should fail");

      // Should have an error message
      const errorMessages = messages.filter((m) => m.type === "error");
      expect(errorMessages.length).toBeGreaterThan(0);

      const errorMsg = errorMessages[0];
      expect(errorMsg.type === "error" && errorMsg.payload.code).toBe("GM_ERROR");
      expect(errorMsg.type === "error" && errorMsg.payload.retryable).toBe(true);
    });
  });

  describe("Mock Response Generation", () => {
    test("generates response containing input", async () => {
      const { ws } = createMockWS();
      const session = new GameSession(ws);
      await session.initialize(adventureId, sessionToken);

      const inputText = "Examine the ancient tome";
      await session.handleInput(inputText);

      const history = session.getHistory();
      const gmResponse = history.entries.find((e) => e.type === "gm_response");

      expect(gmResponse?.content).toContain(inputText);
      expect(gmResponse?.content).toContain("The GM acknowledges");
    });

    test("streams response in chunks", async () => {
      const { ws, messages } = createMockWS();
      const session = new GameSession(ws);
      await session.initialize(adventureId, sessionToken);

      await session.handleInput("Test");

      const chunkMessages = messages.filter((m) => m.type === "gm_response_chunk");

      // Should have multiple chunks (not just one)
      expect(chunkMessages.length).toBeGreaterThan(1);

      // Each chunk should have text content
      for (const msg of chunkMessages) {
        expect(msg.type === "gm_response_chunk" && msg.payload.text).toBeDefined();
        expect(msg.type === "gm_response_chunk" && msg.payload.text.length).toBeGreaterThan(0);
      }
    });
  });
});
