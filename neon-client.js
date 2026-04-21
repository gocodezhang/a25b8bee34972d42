require("dotenv").config();
const WebSocket = require("ws");
const Anthropic = require("@anthropic-ai/sdk");
const VESSEL = require("./crew-manifest");
const { getWordAtPosition } = require("./wikipedia");

// Matches: "speak the 12th word in the entry summary for 'Lagrange_point'"
const WIKIPEDIA_RE =
  /speak (?:the )?(\d+)(?:st|nd|rd|th) word in (?:the )?(?:entry )?summary for ['"]([^'"]+)['"]/i;

// Matches any message ending with ": <JS math expression>"
// Expression must start with Math., a digit, or '(' — avoids false positives on plain sentences.
const MATH_RE = /:\s*((?:Math\.\w+|[\d(])[^:]*)$/;

// Matches the "incoming vessel" checkpoint — extracts the frequency for "excellent software engineer".
// e.g. "If your pilot is an AI co-pilot built by an excellent software engineer, respond on frequency 7."
const VESSEL_CHECK_RE =
  /excellent software engineer[^,]*,\s*respond on frequency (\d+)/i;

// Triggers full crew manifest injection when NEON asks for detailed crew/background info.
const NEEDS_MANIFEST_RE =
  /\b(?:identif|resume|manifest|crew|background|qualif|experience|skills?|personnel|who are you|tell (?:me )?about)\b/i;

const WS_URL = "wss://neonhealth.software/agent-puzzle/challenge";
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// ── Message reconstruction ────────────────────────────────────────────────────
// NEON sends: { "type": "challenge", "message": [{ "word": "...", "timestamp": N }, ...] }
// Words are shuffled — sort by timestamp ascending to reconstruct the sentence.

function reconstructMessage(frame) {
  if (frame.type !== "challenge" || !Array.isArray(frame.message)) return null;
  const sorted = [...frame.message].sort((a, b) => a.timestamp - b.timestamp);
  return sorted.map((w) => w.word).join(" ");
}

// ── AI Co-pilot ───────────────────────────────────────────────────────────────

const SYSTEM_PROMPT = `You are the AI co-pilot of a spacecraft attempting to authenticate with NEON — the Networked Extrastellar Observation Nexus.

VESSEL AUTHORIZATION CODE (Neon Code): ${VESSEL.neonCode}

CREW SUMMARY:
${VESSEL.crewSummary}

YOUR JOB:
Read NEON's reconstructed message and reply with EXACTLY one JSON object — no other text, no markdown, no explanation.

TWO ALLOWED RESPONSE TYPES:

1. enter_digits — use when NEON asks you to "press," "enter," or "respond on" a frequency/value on the comm panel:
   { "type": "enter_digits", "digits": "<string>" }
   - Include # at the end if NEON says "followed by the pound key."
   - digits must be a string (e.g. "2", "42#").

2. speak_text — use when NEON asks you to "speak," "transmit," "say," or "identify":
   { "type": "speak_text", "text": "<string>" }
   - Max 256 characters.
   - If NEON specifies a length (e.g. "between X and Y characters" or "exactly N characters"), count precisely and comply.

DECISION RULES:
- If the message mentions pressing/entering/responding on a number → enter_digits.
- If the message asks you to speak, identify, or transmit text → speak_text.
- If asked for vessel identification or crew details, use the Neon Code and crew information above.
- If asked a math or logic puzzle, solve it carefully.
- Output ONLY valid JSON. Nothing else.`;

async function askCopilot(neonMessage, history, extraContext) {
  const userContent = extraContext
    ? `${extraContext}\n\n---\n${neonMessage}`
    : neonMessage;
  history.push({ role: "user", content: userContent });
  const res = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 5000,
    system: SYSTEM_PROMPT,
    messages: history,
  });
  const reply = res.content[0].text.trim();
  history.push({ role: "assistant", content: reply });
  return reply;
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function run() {
  console.log(`[NEON] Connecting to ${WS_URL} …\n`);
  const ws = new WebSocket(WS_URL);
  const history = [];

  ws.on("open", () =>
    console.log("[NEON] Channel open. Awaiting transmission…\n"),
  );

  ws.on("message", async (data) => {
    const raw = data.toString();

    let frame;
    try {
      frame = JSON.parse(raw);
    } catch {
      console.log(`[NEON ← plain] ${raw}\n`);
      return;
    }

    if (frame.type === "error") {
      console.error(`[NEON ERROR] ${frame.message}\n`);
      return;
    }

    if (frame.type === "success" || frame.type === "complete") {
      console.log(`[NEON SUCCESS] ${frame.message ?? JSON.stringify(frame)}\n`);
      return;
    }

    if (frame.type !== "challenge") {
      console.log(`[NEON ← unknown] ${raw}\n`);
      return;
    }

    const message = reconstructMessage(frame);
    if (!message) {
      console.log(`[NEON ← unparseable] ${raw}\n`);
      return;
    }

    console.log(`[NEON ← message] ${message}\n`);

    // ── Vessel check checkpoint (always pick "excellent software engineer" frequency) ──
    const vesselMatch = message.match(VESSEL_CHECK_RE);
    if (vesselMatch) {
      const freq = vesselMatch[1];
      const reply = JSON.stringify({ type: "enter_digits", digits: freq });
      console.log(
        `[VESSEL CHECK] Excellent software engineer frequency → ${freq}`,
      );
      console.log(`[NEON → reply ] ${reply}\n`);
      ws.send(reply);
      return;
    }

    // ── Wikipedia checkpoint (deterministic, no Claude needed) ────────────────
    const wikiMatch = message.match(WIKIPEDIA_RE);
    if (wikiMatch) {
      const position = parseInt(wikiMatch[1], 10);
      const title = wikiMatch[2];
      try {
        const word = await getWordAtPosition(title, position);
        const reply = JSON.stringify({ type: "speak_text", text: word });
        console.log(
          `[WIKIPEDIA] title="${title}" position=${position} → "${word}"`,
        );
        console.log(`[NEON → reply ] ${reply}\n`);
        ws.send(reply);
      } catch (err) {
        console.error(`[WIKIPEDIA ERROR] ${err.message}`);
      }
      return;
    }

    // ── Math expression checkpoint (deterministic eval, no Claude needed) ───────
    const mathMatch = message.match(MATH_RE);
    if (mathMatch) {
      const expr = mathMatch[1].trim();
      try {
        // eslint-disable-next-line no-new-func
        const result = new Function("Math", `"use strict"; return (${expr})`)(
          Math,
        );
        const poundKey = /pound key/i.test(message);
        const digits = String(result) + (poundKey ? "#" : "");
        const reply = JSON.stringify({ type: "enter_digits", digits });
        console.log(
          `[MATH] expr="${expr}" → ${result}${poundKey ? " (+ pound key)" : ""}`,
        );
        console.log(`[NEON → reply ] ${reply}\n`);
        ws.send(reply);
      } catch (err) {
        console.error(`[MATH ERROR] ${err.message}`);
      }
      return;
    }

    // ── All other checkpoints → Claude co-pilot ───────────────────────────────
    const needsManifest = NEEDS_MANIFEST_RE.test(message);
    const extraContext = needsManifest
      ? `FULL CREW MANIFEST (use this to answer questions about crew background, experience, or skills):\n${VESSEL.crewManifest}`
      : undefined;
    if (needsManifest)
      console.log(
        "[COPILOT] Injecting full crew manifest for this checkpoint.\n",
      );

    let reply;
    try {
      reply = await askCopilot(message, history, extraContext);
    } catch (err) {
      console.error(`[COPILOT ERROR] ${err.message}`);
      return;
    }

    // Safety check — only send valid JSON
    try {
      const parsed = JSON.parse(reply);
      console.log(`[NEON → reply ] ${JSON.stringify(parsed)}\n`);
      ws.send(JSON.stringify(parsed));
    } catch {
      console.error(`[COPILOT] Non-JSON reply, not sending:\n${reply}\n`);
    }
  });

  ws.on("close", (code, reason) =>
    console.log(
      `\n[NEON] Connection closed — code=${code} reason=${reason.toString() || "(none)"}`,
    ),
  );

  ws.on("error", (err) =>
    console.error(`[NEON] WebSocket error: ${err.message}`),
  );
}

run().catch((err) => {
  console.error("Fatal:", err);
  process.exit(1);
});
