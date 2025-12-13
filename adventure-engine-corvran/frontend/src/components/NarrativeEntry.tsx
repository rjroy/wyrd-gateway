import Markdown from "react-markdown";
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
          wordBreak: "break-word",
        }}
        className="narrative-content"
      >
        {isPlayerInput ? (
          <span style={{ whiteSpace: "pre-wrap" }}>{displayContent}</span>
        ) : (
          <Markdown>{displayContent ?? ""}</Markdown>
        )}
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
          .narrative-content p {
            margin: 0 0 0.75em 0;
          }
          .narrative-content p:last-child {
            margin-bottom: 0;
          }
          .narrative-content strong {
            font-weight: 600;
          }
          .narrative-content em {
            font-style: italic;
          }
          .narrative-content ul, .narrative-content ol {
            margin: 0.5em 0;
            padding-left: 1.5em;
          }
          .narrative-content li {
            margin: 0.25em 0;
          }
          .narrative-content blockquote {
            border-left: 3px solid #ccc;
            margin: 0.5em 0;
            padding-left: 1em;
            color: #555;
            font-style: italic;
          }
          .narrative-content code {
            background-color: #e8e8e8;
            padding: 0.1em 0.3em;
            border-radius: 3px;
            font-family: monospace;
            font-size: 0.9em;
          }
          .narrative-content pre {
            background-color: #2d2d2d;
            color: #f8f8f2;
            padding: 1em;
            border-radius: 4px;
            overflow-x: auto;
          }
          .narrative-content pre code {
            background: none;
            padding: 0;
            color: inherit;
          }
          .narrative-content h1, .narrative-content h2, .narrative-content h3 {
            margin: 0.5em 0 0.25em 0;
            font-weight: 600;
          }
          .narrative-content h1 { font-size: 1.3em; }
          .narrative-content h2 { font-size: 1.15em; }
          .narrative-content h3 { font-size: 1.05em; }
        `}
      </style>
    </div>
  );
}
