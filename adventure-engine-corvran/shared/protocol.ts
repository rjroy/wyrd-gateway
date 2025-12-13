// WebSocket Protocol Types for Adventure Engine
// Shared between frontend and backend to ensure type consistency

// Client → Server Messages
export type ClientMessage =
  | { type: "player_input"; payload: { text: string } }
  | { type: "start_adventure"; payload: { adventureId?: string } }
  | { type: "ping" };

// Server → Client Messages
export type ServerMessage =
  | { type: "gm_response_start"; payload: { messageId: string } }
  | { type: "gm_response_chunk"; payload: { messageId: string; text: string } }
  | { type: "gm_response_end"; payload: { messageId: string } }
  | {
      type: "adventure_loaded";
      payload: { adventureId: string; history: NarrativeEntry[] };
    }
  | {
      type: "error";
      payload: { code: ErrorCode; message: string; retryable: boolean };
    }
  | { type: "pong" };

// Error codes for error messages
export type ErrorCode =
  | "INVALID_TOKEN"
  | "ADVENTURE_NOT_FOUND"
  | "RATE_LIMIT"
  | "GM_ERROR"
  | "STATE_CORRUPTED";

// Narrative entry for history
export interface NarrativeEntry {
  id: string; // UUID
  timestamp: string; // ISO 8601
  type: "player_input" | "gm_response";
  content: string;
}
