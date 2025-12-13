import { useState, useCallback } from "react";

export interface AdventureMenuProps {
  onAdventureStart: (adventureId: string, sessionToken: string) => void;
}

interface AdventureData {
  adventureId: string;
  sessionToken: string;
}

const STORAGE_KEYS = {
  ADVENTURE_ID: "adventure_id",
  SESSION_TOKEN: "session_token",
} as const;

export function AdventureMenu({ onAdventureStart }: AdventureMenuProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Check if there's a saved adventure
  const savedAdventureId = localStorage.getItem(STORAGE_KEYS.ADVENTURE_ID);
  const savedSessionToken = localStorage.getItem(STORAGE_KEYS.SESSION_TOKEN);
  const hasSavedAdventure = Boolean(savedAdventureId && savedSessionToken);

  const saveToLocalStorage = useCallback(
    ({ adventureId, sessionToken }: AdventureData) => {
      localStorage.setItem(STORAGE_KEYS.ADVENTURE_ID, adventureId);
      localStorage.setItem(STORAGE_KEYS.SESSION_TOKEN, sessionToken);
    },
    []
  );

  const clearLocalStorage = useCallback(() => {
    localStorage.removeItem(STORAGE_KEYS.ADVENTURE_ID);
    localStorage.removeItem(STORAGE_KEYS.SESSION_TOKEN);
  }, []);

  const handleNewAdventure = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/adventure/new", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        const errorData: unknown = await response.json().catch(() => ({}));
        const errorMessage =
          typeof errorData === "object" &&
          errorData !== null &&
          "message" in errorData &&
          typeof errorData.message === "string"
            ? errorData.message
            : `Server error: ${response.status}`;
        throw new Error(errorMessage);
      }

      const data: unknown = await response.json();

      if (
        typeof data !== "object" ||
        data === null ||
        !("adventureId" in data) ||
        !("sessionToken" in data) ||
        typeof data.adventureId !== "string" ||
        typeof data.sessionToken !== "string"
      ) {
        throw new Error("Invalid response from server");
      }

      // Save to localStorage
      saveToLocalStorage({
        adventureId: data.adventureId,
        sessionToken: data.sessionToken,
      });

      // Notify parent
      onAdventureStart(data.adventureId, data.sessionToken);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create adventure"
      );
    } finally {
      setIsLoading(false);
    }
  }, [saveToLocalStorage, onAdventureStart]);

  const handleResumeAdventure = useCallback(() => {
    if (savedAdventureId && savedSessionToken) {
      onAdventureStart(savedAdventureId, savedSessionToken);
    }
  }, [savedAdventureId, savedSessionToken, onAdventureStart]);

  const handleStartFresh = useCallback(() => {
    clearLocalStorage();
    setError(null);
    window.location.reload();
  }, [clearLocalStorage]);

  return (
    <div
      style={{
        maxWidth: "600px",
        margin: "100px auto",
        padding: "40px",
        fontFamily: "system-ui, sans-serif",
        textAlign: "center",
      }}
    >
      <header style={{ marginBottom: "40px" }}>
        <h1 style={{ fontSize: "32px", marginBottom: "8px" }}>
          Adventure Engine of Corvran
        </h1>
        <p style={{ color: "#666", fontSize: "16px" }}>
          Begin your journey or resume where you left off
        </p>
      </header>

      <main
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "16px",
          alignItems: "center",
        }}
      >
        {error && (
          <div
            style={{
              padding: "12px 16px",
              backgroundColor: "#fee2e2",
              color: "#dc2626",
              borderRadius: "6px",
              border: "1px solid #dc262633",
              marginBottom: "8px",
              width: "100%",
            }}
          >
            <p style={{ margin: 0, fontSize: "14px" }}>
              <strong>Error:</strong> {error}
            </p>
            <button
              onClick={handleStartFresh}
              style={{
                marginTop: "8px",
                padding: "6px 12px",
                fontSize: "14px",
                backgroundColor: "#dc2626",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              Start Fresh
            </button>
          </div>
        )}

        {hasSavedAdventure && !error && (
          <button
            onClick={handleResumeAdventure}
            disabled={isLoading}
            style={{
              padding: "16px 32px",
              fontSize: "18px",
              fontWeight: 600,
              backgroundColor: "#22c55e",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: isLoading ? "not-allowed" : "pointer",
              width: "100%",
              maxWidth: "300px",
              transition: "background-color 0.2s",
            }}
            onMouseEnter={(e) => {
              if (!isLoading)
                (e.target as HTMLButtonElement).style.backgroundColor =
                  "#16a34a";
            }}
            onMouseLeave={(e) => {
              if (!isLoading)
                (e.target as HTMLButtonElement).style.backgroundColor =
                  "#22c55e";
            }}
          >
            Resume Adventure
          </button>
        )}

        <button
          onClick={() => {
            void handleNewAdventure();
          }}
          disabled={isLoading}
          style={{
            padding: "16px 32px",
            fontSize: "18px",
            fontWeight: 600,
            backgroundColor: "#007bff",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: isLoading ? "not-allowed" : "pointer",
            width: "100%",
            maxWidth: "300px",
            opacity: isLoading ? 0.6 : 1,
            transition: "background-color 0.2s, opacity 0.2s",
          }}
          onMouseEnter={(e) => {
            if (!isLoading)
              (e.target as HTMLButtonElement).style.backgroundColor = "#0056b3";
          }}
          onMouseLeave={(e) => {
            if (!isLoading)
              (e.target as HTMLButtonElement).style.backgroundColor = "#007bff";
          }}
        >
          {isLoading ? "Creating..." : "New Adventure"}
        </button>

        {hasSavedAdventure && !error && (
          <p style={{ color: "#666", fontSize: "14px", marginTop: "8px" }}>
            Adventure ID: {savedAdventureId?.slice(0, 8)}...
          </p>
        )}
      </main>
    </div>
  );
}
