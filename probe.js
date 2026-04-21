/**
 * probe.js — connect and dump raw frames so we can see NEON's wire format.
 * Does NOT respond to anything; just listens and logs for 30 seconds.
 */
require("dotenv").config();
const WebSocket = require("ws");

const WS_URL = "wss://neonhealth.software/agent-puzzle/challenge";

const ws = new WebSocket(WS_URL);

ws.on("open", () => console.log("[probe] connected\n"));

ws.on("message", (data) => {
  const raw = data.toString();
  console.log("─── FRAME ───────────────────────────────────────────");
  console.log(raw);
  try {
    const parsed = JSON.parse(raw);
    console.log("(parsed)", JSON.stringify(parsed, null, 2));
  } catch {
    console.log("(not JSON — plain text)");
  }
  console.log("");
});

ws.on("close", (code, reason) =>
  console.log(`[probe] closed code=${code} reason=${reason.toString()}`)
);
ws.on("error", (err) => console.error("[probe] error:", err.message));

setTimeout(() => {
  console.log("[probe] 30 s elapsed — closing");
  ws.close();
}, 30_000);
