// Game Session Management
// Manages the interaction between WebSocket connections and the Claude Agent SDK
// Implements input queuing to prevent race conditions (REQ-F-18)

import type { WSContext } from "hono/ws";
import { randomUUID } from "node:crypto";
import { AdventureStateManager } from "./adventure-state";
import type { ServerMessage, NarrativeEntry } from "./types/protocol";

/**
 * GameSession manages a single player's adventure session
 * Handles input queuing, GM response streaming, and state updates
 */
export class GameSession {
  private ws: WSContext;
  private stateManager: AdventureStateManager;
  private inputQueue: string[] = [];
  private isProcessing = false;

  constructor(ws: WSContext) {
    this.ws = ws;
    this.stateManager = new AdventureStateManager();
    // State will be loaded by calling initialize() with adventureId and sessionToken
  }

  /**
   * Initialize session by loading adventure state
   * Must be called before using the session
   */
  async initialize(
    adventureId: string,
    sessionToken: string
  ): Promise<{ success: boolean; error?: string }> {
    const result = await this.stateManager.load(adventureId, sessionToken);

    if (!result.success) {
      return {
        success: false,
        error: result.error.message,
      };
    }

    return { success: true };
  }

  /**
   * Handle player input with queueing to prevent race conditions
   * Queues input and processes if not already busy
   * @param text Player input text
   */
  async handleInput(text: string): Promise<void> {
    // Add to queue
    this.inputQueue.push(text);

    // If already processing, the current handler will pick up the next item
    if (this.isProcessing) {
      return;
    }

    // Start processing queue
    await this.processQueue();
  }

  /**
   * Process queued inputs sequentially
   * Continues until queue is empty
   */
  private async processQueue(): Promise<void> {
    this.isProcessing = true;

    try {
      while (this.inputQueue.length > 0) {
        // Get next input from queue
        const input = this.inputQueue.shift();
        if (!input) {
          break;
        }

        // Process this input
        await this.processInput(input);
      }
    } finally {
      this.isProcessing = false;
    }
  }

  /**
   * Process a single input: generate response and update state
   * @param input Player input text
   */
  private async processInput(input: string): Promise<void> {
    const messageId = randomUUID();

    try {
      // Log player input to history
      const playerEntry: NarrativeEntry = {
        id: randomUUID(),
        timestamp: new Date().toISOString(),
        type: "player_input",
        content: input,
      };
      await this.stateManager.appendHistory(playerEntry);

      // Send response start
      this.sendMessage({
        type: "gm_response_start",
        payload: { messageId },
      });

      // Generate and stream GM response
      let fullResponse = "";
      const responseGenerator = this.generateMockResponse(input);

      for await (const chunk of responseGenerator) {
        fullResponse += chunk;

        // Send chunk
        this.sendMessage({
          type: "gm_response_chunk",
          payload: { messageId, text: chunk },
        });
      }

      // Send response end
      this.sendMessage({
        type: "gm_response_end",
        payload: { messageId },
      });

      // Log GM response to history
      const gmEntry: NarrativeEntry = {
        id: messageId,
        timestamp: new Date().toISOString(),
        type: "gm_response",
        content: fullResponse,
      };
      await this.stateManager.appendHistory(gmEntry);

      // Update scene description (simple mock for now)
      // In real implementation, this would be extracted from GM response
      await this.stateManager.updateScene(
        fullResponse.substring(0, 200) + "..."
      );
    } catch (error) {
      console.error("Error processing input:", error);

      // Send error to client
      this.sendMessage({
        type: "error",
        payload: {
          code: "GM_ERROR",
          message: `Failed to process input: ${(error as Error).message}`,
          retryable: true,
        },
      });
    }
  }

  /**
   * Generate mock GM response (to be replaced with Claude Agent SDK in TASK-006)
   * Simulates streaming with character-by-character delays
   * @param input Player input
   */
  private async *generateMockResponse(
    input: string
  ): AsyncGenerator<string, void, unknown> {
    const response = `The GM acknowledges: "${input}". The adventure continues...`;

    for (const char of response) {
      yield char;
      // Simulate streaming delay
      await new Promise((resolve) => setTimeout(resolve, 20));
    }
  }

  /**
   * Send a message to the WebSocket client
   * @param message Server message to send
   */
  private sendMessage(message: ServerMessage): void {
    try {
      this.ws.send(JSON.stringify(message));
    } catch (error) {
      console.error("Failed to send WebSocket message:", error);
    }
  }

  /**
   * Get current adventure state
   */
  getState() {
    return this.stateManager.getState();
  }

  /**
   * Get current narrative history
   */
  getHistory() {
    return this.stateManager.getHistory();
  }

  /**
   * Get number of queued inputs
   * Useful for testing queue behavior
   */
  getQueueLength(): number {
    return this.inputQueue.length;
  }

  /**
   * Check if session is currently processing
   * Useful for testing queue behavior
   */
  getIsProcessing(): boolean {
    return this.isProcessing;
  }
}
