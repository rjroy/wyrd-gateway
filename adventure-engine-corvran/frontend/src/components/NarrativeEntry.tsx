import type { NarrativeEntry as NarrativeEntryType } from "../types/protocol";

interface NarrativeEntryProps {
  entry: NarrativeEntryType;
  isStreaming?: boolean;
  streamingText?: string;
}

export function NarrativeEntry({
  entry,
  isStreaming = false,
  streamingText,
}: NarrativeEntryProps) {
  const isPlayerInput = entry.type === "player_input";
  const displayContent = isStreaming ? streamingText : entry.content;

  return (
    <div
      style={{
        marginBottom: "16px",
        padding: "12px 16px",
        borderRadius: "8px",
        backgroundColor: isPlayerInput ? "#e3f2fd" : "#f5f5f5",
        borderLeft: `4px solid ${isPlayerInput ? "#2196f3" : "#757575"}`,
      }}
    >
      <div
        style={{
          fontSize: "12px",
          color: "#666",
          marginBottom: "4px",
          fontWeight: "500",
        }}
      >
        {isPlayerInput ? "You" : "GM"}
        <span style={{ marginLeft: "8px", fontWeight: "normal" }}>
          {new Date(entry.timestamp).toLocaleTimeString()}
        </span>
      </div>
      <div
        style={{
          fontSize: "15px",
          lineHeight: "1.6",
          color: "#212121",
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
        }}
      >
        {displayContent}
        {isStreaming && (
          <span
            style={{
              display: "inline-block",
              width: "2px",
              height: "1em",
              backgroundColor: "#757575",
              marginLeft: "2px",
              animation: "blink 1s step-end infinite",
            }}
          />
        )}
      </div>
      <style>
        {`
          @keyframes blink {
            0%, 100% { opacity: 1; }
            50% { opacity: 0; }
          }
        `}
      </style>
    </div>
  );
}
