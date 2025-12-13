// Hono Server with WebSocket Support for Adventure Engine
// Implements REST endpoints for adventure management and WebSocket upgrade

import { Hono } from "hono";
import { createBunWebSocket } from "hono/bun";
import type { WSContext } from "hono/ws";
import { AdventureStateManager } from "./adventure-state";
import type { ClientMessage, ServerMessage } from "./types/protocol";

// WebSocket connection tracking
interface WSConnection {
  ws: WSContext;
  adventureId: string;
  sessionToken: string;
  lastPing: number;
}

const connections = new Map<WSContext, WSConnection>();

// Create Bun WebSocket adapter
const { upgradeWebSocket, websocket } = createBunWebSocket();

// Initialize Hono app
const app = new Hono();

// Shared AdventureStateManager instance
// In production, this could be dependency-injected for better testability
const stateManager = new AdventureStateManager();

// Health check
app.get("/", (c) => c.text("Adventure Engine Backend"));

// REST Endpoints

/**
 * POST /adventure/new
 * Create a new adventure and return its ID and session token
 */
app.post("/adventure/new", async (c) => {
  try {
    const state = await stateManager.create();

    return c.json({
      adventureId: state.id,
      sessionToken: state.sessionToken,
    });
  } catch (error) {
    console.error("Failed to create adventure:", error);
    return c.json(
      {
        error: "Failed to create adventure",
        message: (error as Error).message,
      },
      500
    );
  }
});

/**
 * GET /adventure/:id
 * Get adventure metadata (does NOT require authentication)
 */
app.get("/adventure/:id", async (c) => {
  const id = c.req.param("id");

  // Create a temporary state manager for this request
  const manager = new AdventureStateManager();

  // Try to load without token validation (just to get metadata)
  // We'll use a dummy token to bypass the token check
  const result = await manager.load(id, "");

  if (!result.success) {
    if (result.error.type === "NOT_FOUND") {
      return c.json(
        {
          error: "Adventure not found",
          adventureId: id,
        },
        404
      );
    }

    // For invalid token or corrupted state, we still want to check if it exists
    // So let's try a different approach: just check if the directory exists
    try {
      const state = manager.getState();
      if (!state) {
        return c.json(
          {
            error: "Adventure not found",
            adventureId: id,
          },
          404
        );
      }
    } catch {
      return c.json(
        {
          error: "Failed to load adventure",
          message: result.error.message,
        },
        500
      );
    }
  }

  const state = manager.getState();
  if (!state) {
    return c.json(
      {
        error: "Adventure not found",
        adventureId: id,
      },
      404
    );
  }

  return c.json({
    id: state.id,
    createdAt: state.createdAt,
    lastActiveAt: state.lastActiveAt,
    currentScene: state.currentScene,
  });
});

/**
 * GET /ws
 * WebSocket upgrade endpoint with token and adventureId validation
 * Query params: token, adventureId
 */
app.get(
  "/ws",
  upgradeWebSocket((c) => {
    // Extract query params
    const token = c.req.query("token");
    const adventureId = c.req.query("adventureId");

    // Validate required params
    if (!token || !adventureId) {
      // Note: We can't send a proper error response here because
      // the upgrade has already started. The connection will be closed
      // in onOpen after validation.
      console.warn("WebSocket upgrade missing required params:", {
        token: !!token,
        adventureId: !!adventureId,
      });
    }

    return {
      onOpen(event, ws) {
        console.log("WebSocket opened:", { adventureId, hasToken: !!token });

        // Validate params (deferred from upgrade handler)
        if (!token || !adventureId) {
          const errorMsg: ServerMessage = {
            type: "error",
            payload: {
              code: "INVALID_TOKEN",
              message: "Missing token or adventureId",
              retryable: false,
            },
          };
          ws.send(JSON.stringify(errorMsg));
          ws.close(1008, "Missing authentication parameters");
          return;
        }

        // Store connection info
        connections.set(ws, {
          ws,
          adventureId,
          sessionToken: token,
          lastPing: Date.now(),
        });

        // Validate adventure and token asynchronously
        // Note: We do this in the background to avoid blocking onOpen
        void validateAndLoadAdventure(ws, adventureId, token);
      },

      onMessage(event, ws) {
        const conn = connections.get(ws);
        if (!conn) {
          console.warn("Message from untracked connection");
          ws.close(1008, "Connection not authenticated");
          return;
        }

        // Parse message
        let message: ClientMessage;
        try {
          // Handle different data types from WebSocket
          let dataString: string;
          if (typeof event.data === "string") {
            dataString = event.data;
          } else if (event.data instanceof Blob) {
            // For Blob, we'd need to await text(), but that's async
            // For now, reject Blob messages
            throw new Error("Blob messages not supported");
          } else if (event.data instanceof ArrayBuffer) {
            dataString = new TextDecoder().decode(event.data);
          } else {
            throw new Error("Unsupported message type");
          }
          message = JSON.parse(dataString) as ClientMessage;
        } catch (error) {
          console.error("Failed to parse client message:", error);
          const errorMsg: ServerMessage = {
            type: "error",
            payload: {
              code: "GM_ERROR",
              message: "Invalid message format",
              retryable: false,
            },
          };
          ws.send(JSON.stringify(errorMsg));
          return;
        }

        // Handle message types
        switch (message.type) {
          case "ping": {
            conn.lastPing = Date.now();
            const pong: ServerMessage = { type: "pong" };
            ws.send(JSON.stringify(pong));
            break;
          }

          case "player_input":
          case "start_adventure":
            // These will be handled by GameSession in TASK-005
            // For now, just log them
            console.log("Received message (not yet handled):", message.type);
            break;

          default:
            console.warn("Unknown message type:", message);
        }
      },

      onClose(event, ws) {
        const conn = connections.get(ws);
        if (conn) {
          console.log("WebSocket closed:", {
            adventureId: conn.adventureId,
            code: event.code,
            reason: event.reason,
          });
          connections.delete(ws);
        }
      },

      onError(event, ws) {
        const conn = connections.get(ws);
        console.error("WebSocket error:", {
          adventureId: conn?.adventureId,
          error: event,
        });
      },
    };
  })
);

/**
 * Validate adventure and token, load state, and send confirmation to client
 */
async function validateAndLoadAdventure(
  ws: WSContext,
  adventureId: string,
  token: string
): Promise<void> {
  const manager = new AdventureStateManager();
  const result = await manager.load(adventureId, token);

  if (!result.success) {
    let errorCode: "INVALID_TOKEN" | "ADVENTURE_NOT_FOUND" | "STATE_CORRUPTED";
    let errorMessage: string;

    switch (result.error.type) {
      case "NOT_FOUND":
        errorCode = "ADVENTURE_NOT_FOUND";
        errorMessage = result.error.message;
        break;
      case "INVALID_TOKEN":
        errorCode = "INVALID_TOKEN";
        errorMessage = result.error.message;
        break;
      case "CORRUPTED":
        errorCode = "STATE_CORRUPTED";
        errorMessage = result.error.message;
        break;
    }

    const errorMsg: ServerMessage = {
      type: "error",
      payload: {
        code: errorCode,
        message: errorMessage,
        retryable: result.error.type === "CORRUPTED",
      },
    };

    ws.send(JSON.stringify(errorMsg));
    ws.close(1008, "Authentication failed");
    connections.delete(ws);
    return;
  }

  // Send adventure loaded confirmation with history
  const loadedMsg: ServerMessage = {
    type: "adventure_loaded",
    payload: {
      adventureId: result.state.id,
      history: result.history.entries,
    },
  };

  ws.send(JSON.stringify(loadedMsg));
}

// Heartbeat monitoring
// Check for stale connections every 30 seconds
const HEARTBEAT_INTERVAL = 30_000;
const HEARTBEAT_TIMEOUT = 60_000;

setInterval(() => {
  const now = Date.now();
  for (const [ws, conn] of connections.entries()) {
    if (now - conn.lastPing > HEARTBEAT_TIMEOUT) {
      console.log("Closing stale connection:", conn.adventureId);
      ws.close(1000, "Heartbeat timeout");
      connections.delete(ws);
    }
  }
}, HEARTBEAT_INTERVAL);

// Export for Bun server
export default {
  fetch: app.fetch,
  websocket,
};

// Export for testing
export { app, connections };
