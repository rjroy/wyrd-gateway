import { Hono } from "hono";
import type { ClientMessage, ServerMessage } from "./types/protocol";

// Type verification (unused, but ensures imports work)
const _typeCheck: ClientMessage = { type: "ping" };
const _serverCheck: ServerMessage = { type: "pong" };
void _typeCheck;
void _serverCheck;

const app = new Hono();

app.get("/", (c) => c.text("Adventure Engine Backend"));

export default app;
