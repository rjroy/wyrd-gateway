import { Hono } from "hono";

const app = new Hono();

app.get("/", (c) => c.text("Adventure Engine Backend"));

export default app;
