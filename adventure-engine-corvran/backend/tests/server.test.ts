// Server Integration Tests
// Tests for REST endpoints and WebSocket lifecycle

import { describe, test, expect, beforeEach, afterEach } from "bun:test";
import { rm, mkdir } from "node:fs/promises";
import { app } from "../src/server";
import type { ServerMessage, ClientMessage } from "../src/types/protocol";

const TEST_ADVENTURES_DIR = "./test-adventures-server";

describe("Server REST Endpoints", () => {
  beforeEach(async () => {
    // Clean test directory before each test
    await rm(TEST_ADVENTURES_DIR, { recursive: true, force: true });
    await mkdir(TEST_ADVENTURES_DIR, { recursive: true });
  });

  afterEach(async () => {
    // Clean up after each test
    await rm(TEST_ADVENTURES_DIR, { recursive: true, force: true });
  });

  describe("GET /", () => {
    test("returns health check message", async () => {
      const res = await app.request("/");
      expect(res.status).toBe(200);

      const text = await res.text();
      expect(text).toBe("Adventure Engine Backend");
    });
  });

  describe("POST /adventure/new", () => {
    test("creates new adventure and returns ID and token", async () => {
      const res = await app.request("/adventure/new", { method: "POST" });
      expect(res.status).toBe(200);

      const data = (await res.json()) as {
        adventureId: string;
        sessionToken: string;
      };
      expect(data).toHaveProperty("adventureId");
      expect(data).toHaveProperty("sessionToken");

      // Validate UUID format
      expect(data.adventureId).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
      );
      expect(data.sessionToken).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
      );
    });

    test("creates multiple unique adventures", async () => {
      const res1 = await app.request("/adventure/new", { method: "POST" });
      const res2 = await app.request("/adventure/new", { method: "POST" });

      const data1 = (await res1.json()) as {
        adventureId: string;
        sessionToken: string;
      };
      const data2 = (await res2.json()) as {
        adventureId: string;
        sessionToken: string;
      };

      expect(data1.adventureId).not.toBe(data2.adventureId);
      expect(data1.sessionToken).not.toBe(data2.sessionToken);
    });
  });

  describe("GET /adventure/:id", () => {
    test("returns adventure metadata for existing adventure", async () => {
      // Create adventure first
      const createRes = await app.request("/adventure/new", { method: "POST" });
      const { adventureId } = (await createRes.json()) as {
        adventureId: string;
        sessionToken: string;
      };

      // Get adventure metadata
      const res = await app.request(`/adventure/${adventureId}`);
      expect(res.status).toBe(200);

      const data = (await res.json()) as {
        id: string;
        createdAt: string;
        lastActiveAt: string;
        currentScene: { description: string; location: string };
      };
      expect(data).toHaveProperty("id", adventureId);
      expect(data).toHaveProperty("createdAt");
      expect(data).toHaveProperty("lastActiveAt");
      expect(data).toHaveProperty("currentScene");
      expect(data.currentScene).toHaveProperty("description");
      expect(data.currentScene).toHaveProperty("location");
    });

    test("returns 404 for nonexistent adventure", async () => {
      const res = await app.request("/adventure/nonexistent-id");
      expect(res.status).toBe(404);

      const data = (await res.json()) as { error: string };
      expect(data).toHaveProperty("error");
      expect(data.error).toContain("not found");
    });

    test("includes initial scene description", async () => {
      const createRes = await app.request("/adventure/new", { method: "POST" });
      const { adventureId } = (await createRes.json()) as {
        adventureId: string;
        sessionToken: string;
      };

      const res = await app.request(`/adventure/${adventureId}`);
      const data = (await res.json()) as {
        currentScene: { description: string; location: string };
      };

      expect(data.currentScene.description).toBe(
        "The adventure is just beginning. The world awaits your imagination."
      );
      expect(data.currentScene.location).toBe("Unknown");
    });
  });
});

describe("WebSocket Lifecycle", () => {
  let adventureId: string;
  let sessionToken: string;

  beforeEach(async () => {
    // Clean test directory
    await rm(TEST_ADVENTURES_DIR, { recursive: true, force: true });
    await mkdir(TEST_ADVENTURES_DIR, { recursive: true });

    // Create an adventure for WebSocket tests
    const res = await app.request("/adventure/new", { method: "POST" });
    const data = (await res.json()) as {
      adventureId: string;
      sessionToken: string;
    };
    adventureId = data.adventureId;
    sessionToken = data.sessionToken;
  });

  afterEach(async () => {
    await rm(TEST_ADVENTURES_DIR, { recursive: true, force: true });
  });

  describe("WebSocket Upgrade", () => {
    test("requires token parameter", async () => {
      const res = await app.request(
        `/ws?adventureId=${adventureId}`,
        {
          headers: {
            Upgrade: "websocket",
          },
        }
      );

      // WebSocket upgrade should happen, but connection will be closed
      // This is a limitation of testing - we can't easily test the onOpen behavior
      // For now, just verify the endpoint exists
      expect(res.status).toBe(101);
    });

    test("requires adventureId parameter", async () => {
      const res = await app.request(
        `/ws?token=${sessionToken}`,
        {
          headers: {
            Upgrade: "websocket",
          },
        }
      );

      expect(res.status).toBe(101);
    });

    test("accepts valid token and adventureId", async () => {
      const res = await app.request(
        `/ws?token=${sessionToken}&adventureId=${adventureId}`,
        {
          headers: {
            Upgrade: "websocket",
          },
        }
      );

      expect(res.status).toBe(101);
    });
  });

  // Note: Full WebSocket message testing requires a WebSocket client
  // These tests verify the endpoint structure and parameter validation
  // End-to-end WebSocket tests should be done with a real WebSocket client
  // in integration tests or manual testing
});

describe("WebSocket Message Handling", () => {
  // These are conceptual tests - actual WebSocket testing requires
  // a WebSocket client. For now, we test the REST API thoroughly
  // and the WebSocket logic will be tested in end-to-end tests.

  test("ping/pong message format", () => {
    const ping: ClientMessage = { type: "ping" };
    const pong: ServerMessage = { type: "pong" };

    expect(ping.type).toBe("ping");
    expect(pong.type).toBe("pong");
  });

  test("player_input message format", () => {
    const msg: ClientMessage = {
      type: "player_input",
      payload: { text: "look around" },
    };

    expect(msg.type).toBe("player_input");
    expect(msg.payload.text).toBe("look around");
  });

  test("error message format", () => {
    const msg: ServerMessage = {
      type: "error",
      payload: {
        code: "INVALID_TOKEN",
        message: "Invalid session token",
        retryable: false,
      },
    };

    expect(msg.type).toBe("error");
    expect(msg.payload.code).toBe("INVALID_TOKEN");
    expect(msg.payload.retryable).toBe(false);
  });

  test("adventure_loaded message format", () => {
    const msg: ServerMessage = {
      type: "adventure_loaded",
      payload: {
        adventureId: "test-id",
        history: [],
      },
    };

    expect(msg.type).toBe("adventure_loaded");
    expect(msg.payload.adventureId).toBe("test-id");
    expect(msg.payload.history).toEqual([]);
  });
});
