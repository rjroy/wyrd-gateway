import { describe, test, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useWebSocket } from "../../src/hooks/useWebSocket";
import type { ServerMessage } from "../../../../shared/protocol";

// Get access to MockWebSocket instances
let mockWebSocketInstance: MockWebSocket | null = null;

class MockWebSocket {
  static CONNECTING = 0;
  static OPEN = 1;
  static CLOSING = 2;
  static CLOSED = 3;

  url: string;
  readyState: number = MockWebSocket.CONNECTING;
  onopen: ((event: Event) => void) | null = null;
  onclose: ((event: CloseEvent) => void) | null = null;
  onmessage: ((event: MessageEvent) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;
  sendMock = vi.fn();
  closeMock = vi.fn();

  constructor(url: string) {
    this.url = url;
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    mockWebSocketInstance = this;
  }

  send(data: string): void {
    this.sendMock(data);
  }

  close(code?: number, reason?: string): void {
    this.closeMock(code, reason);
    this.readyState = MockWebSocket.CLOSED;
  }

  // Test helpers
  simulateOpen(): void {
    this.readyState = MockWebSocket.OPEN;
    this.onopen?.(new Event("open"));
  }

  simulateMessage(data: ServerMessage): void {
    this.onmessage?.(new MessageEvent("message", { data: JSON.stringify(data) }));
  }

  simulateClose(code = 1000, reason = ""): void {
    this.readyState = MockWebSocket.CLOSED;
    this.onclose?.(new CloseEvent("close", { code, reason }));
  }

  simulateError(): void {
    this.onerror?.(new Event("error"));
  }
}

// Replace global WebSocket
// @ts-expect-error - replacing for testing
globalThis.WebSocket = MockWebSocket;

describe("useWebSocket", () => {
  const defaultOptions = {
    adventureId: "test-adventure-id",
    sessionToken: "test-session-token",
    onMessage: vi.fn(),
  };

  beforeEach(() => {
    vi.useFakeTimers();
    mockWebSocketInstance = null;
  });

  describe("connection", () => {
    test("connects on mount", () => {
      renderHook(() => useWebSocket(defaultOptions));

      expect(mockWebSocketInstance).not.toBeNull();
      expect(mockWebSocketInstance?.url).toContain("adventureId=test-adventure-id");
      expect(mockWebSocketInstance?.url).toContain("token=test-session-token");
    });

    test("status is 'disconnected' initially", () => {
      const { result } = renderHook(() => useWebSocket(defaultOptions));

      // Before connection opens, status should be disconnected
      expect(result.current.status).toBe("disconnected");
    });

    test("status becomes 'connected' after WebSocket opens", () => {
      const { result } = renderHook(() => useWebSocket(defaultOptions));

      act(() => {
        mockWebSocketInstance?.simulateOpen();
      });

      expect(result.current.status).toBe("connected");
    });

    test("calls onStatusChange when status changes", () => {
      const onStatusChange = vi.fn();
      renderHook(() =>
        useWebSocket({ ...defaultOptions, onStatusChange })
      );

      act(() => {
        mockWebSocketInstance?.simulateOpen();
      });

      expect(onStatusChange).toHaveBeenCalledWith("connected");
    });

    test("sends start_adventure message on connect", () => {
      renderHook(() => useWebSocket(defaultOptions));

      act(() => {
        mockWebSocketInstance?.simulateOpen();
      });

      expect(mockWebSocketInstance?.sendMock).toHaveBeenCalled();
      const sentMessage = JSON.parse(
        mockWebSocketInstance?.sendMock.mock.calls[0][0] as string
      ) as { type: string; payload: { adventureId: string } };
      expect(sentMessage.type).toBe("start_adventure");
      expect(sentMessage.payload.adventureId).toBe("test-adventure-id");
    });
  });

  describe("message handling", () => {
    test("calls onMessage when message is received", () => {
      const onMessage = vi.fn();
      renderHook(() => useWebSocket({ ...defaultOptions, onMessage }));

      act(() => {
        mockWebSocketInstance?.simulateOpen();
      });

      const testMessage: ServerMessage = { type: "pong" };
      act(() => {
        mockWebSocketInstance?.simulateMessage(testMessage);
      });

      expect(onMessage).toHaveBeenCalledWith(testMessage);
    });

    test("handles adventure_loaded message", () => {
      const onMessage = vi.fn();
      renderHook(() => useWebSocket({ ...defaultOptions, onMessage }));

      act(() => {
        mockWebSocketInstance?.simulateOpen();
      });

      const loadedMessage: ServerMessage = {
        type: "adventure_loaded",
        payload: { adventureId: "test-id", history: [] },
      };
      act(() => {
        mockWebSocketInstance?.simulateMessage(loadedMessage);
      });

      expect(onMessage).toHaveBeenCalledWith(loadedMessage);
    });
  });

  describe("sendMessage", () => {
    test("sends JSON message when connected", () => {
      const { result } = renderHook(() => useWebSocket(defaultOptions));

      act(() => {
        mockWebSocketInstance?.simulateOpen();
      });

      // Clear the start_adventure call
      mockWebSocketInstance?.sendMock.mockClear();

      act(() => {
        result.current.sendMessage({ type: "ping" });
      });

      expect(mockWebSocketInstance?.sendMock).toHaveBeenCalledWith(
        JSON.stringify({ type: "ping" })
      );
    });

    test("does not send when disconnected", () => {
      const { result } = renderHook(() => useWebSocket(defaultOptions));

      // Don't open the connection
      mockWebSocketInstance?.sendMock.mockClear();

      act(() => {
        result.current.sendMessage({ type: "ping" });
      });

      expect(mockWebSocketInstance?.sendMock).not.toHaveBeenCalled();
    });
  });

  describe("disconnect", () => {
    test("closes WebSocket when disconnect is called", () => {
      const { result } = renderHook(() => useWebSocket(defaultOptions));

      act(() => {
        mockWebSocketInstance?.simulateOpen();
      });

      act(() => {
        result.current.disconnect();
      });

      expect(mockWebSocketInstance?.closeMock).toHaveBeenCalled();
      expect(result.current.status).toBe("disconnected");
    });

    test("does not reconnect after intentional disconnect", () => {
      const { result } = renderHook(() => useWebSocket(defaultOptions));

      act(() => {
        mockWebSocketInstance?.simulateOpen();
      });

      act(() => {
        result.current.disconnect();
      });

      // Simulate close event
      act(() => {
        mockWebSocketInstance?.simulateClose();
      });

      // Fast forward timers
      act(() => {
        vi.advanceTimersByTime(5000);
      });

      expect(result.current.status).toBe("disconnected");
    });
  });

  describe("heartbeat", () => {
    test("sends ping every 30 seconds", () => {
      renderHook(() => useWebSocket(defaultOptions));

      act(() => {
        mockWebSocketInstance?.simulateOpen();
      });

      mockWebSocketInstance?.sendMock.mockClear();

      // Advance 30 seconds
      act(() => {
        vi.advanceTimersByTime(30000);
      });

      expect(mockWebSocketInstance?.sendMock).toHaveBeenCalledWith(
        JSON.stringify({ type: "ping" })
      );
    });
  });

  describe("reconnection", () => {
    test("status becomes 'reconnecting' after unintentional close", () => {
      const { result } = renderHook(() => useWebSocket(defaultOptions));

      act(() => {
        mockWebSocketInstance?.simulateOpen();
      });

      act(() => {
        mockWebSocketInstance?.simulateClose(1006, "Connection lost");
      });

      expect(result.current.status).toBe("reconnecting");
    });

    test("attempts reconnect with exponential backoff", () => {
      renderHook(() => useWebSocket(defaultOptions));

      act(() => {
        mockWebSocketInstance?.simulateOpen();
      });

      const firstInstance = mockWebSocketInstance;

      // First disconnect
      act(() => {
        mockWebSocketInstance?.simulateClose(1006);
      });

      // Advance 1 second (initial retry delay)
      act(() => {
        vi.advanceTimersByTime(1000);
      });

      // Should have created a new WebSocket
      expect(mockWebSocketInstance).not.toBe(firstInstance);
    });
  });
});
