import { useState, useCallback } from "react";
import { AdventureMenu } from "./components";

interface AdventureSession {
  adventureId: string;
  sessionToken: string;
}

function App() {
  const [session, setSession] = useState<AdventureSession | null>(null);
  const [narrativeLog] = useState<string[]>([
    "Welcome to the Adventure Engine of Corvran",
  ]);

  const handleAdventureStart = useCallback(
    (adventureId: string, sessionToken: string) => {
      setSession({ adventureId, sessionToken });
    },
    []
  );

  // If no session, show the menu
  if (!session) {
    return <AdventureMenu onAdventureStart={handleAdventureStart} />;
  }

  // Otherwise, show the game view
  return (
    <div
      style={{
        maxWidth: "800px",
        margin: "0 auto",
        padding: "20px",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <header style={{ marginBottom: "20px" }}>
        <h1>Adventure Engine of Corvran</h1>
        <p style={{ color: "#666", fontSize: "14px" }}>
          Adventure: {session.adventureId.slice(0, 8)}...
        </p>
      </header>

      <main>
        <section
          style={{
            marginBottom: "20px",
            border: "1px solid #ccc",
            borderRadius: "4px",
            padding: "16px",
            minHeight: "300px",
            maxHeight: "500px",
            overflowY: "auto",
            backgroundColor: "#f9f9f9",
          }}
        >
          <h2 style={{ marginTop: 0 }}>Narrative Log</h2>
          <div>
            {narrativeLog.map((entry, index) => (
              <p key={index} style={{ margin: "8px 0" }}>
                {entry}
              </p>
            ))}
          </div>
        </section>

        <section>
          <h2>Input</h2>
          <div style={{ display: "flex", gap: "8px" }}>
            <input
              type="text"
              placeholder="Enter your command..."
              style={{
                flex: 1,
                padding: "8px 12px",
                fontSize: "16px",
                border: "1px solid #ccc",
                borderRadius: "4px",
              }}
            />
            <button
              style={{
                padding: "8px 16px",
                fontSize: "16px",
                backgroundColor: "#007bff",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              Send
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
