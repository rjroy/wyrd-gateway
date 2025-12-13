import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import type { ClientMessage, ServerMessage } from "./types/protocol";

// Type verification (unused, but ensures imports work)
const _typeCheck: ClientMessage = { type: "ping" };
const _serverCheck: ServerMessage = { type: "pong" };
void _typeCheck;
void _serverCheck;

function App() {
  return <div>Adventure Engine - Loading...</div>;
}

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}
