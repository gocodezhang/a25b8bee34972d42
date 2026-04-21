# NEON Authentication Client

An AI co-pilot that autonomously authenticates with **NEON** (Networked Extrastellar Observation Nexus) over a WebSocket challenge-response protocol.

**Repository:** [github.com/gocodezhang/a25b8bee34972d42](https://github.com/gocodezhang/a25b8bee34972d42)

---

## How It Works

NEON transmits challenges as scrambled word arrays with timestamps. The client reconstructs each message by sorting words by timestamp, then routes it to the appropriate handler:

| Checkpoint type | Detection | Handler |
|---|---|---|
| Vessel frequency check | "excellent software engineer … respond on frequency N" | Regex — picks the correct frequency directly |
| Wikipedia word lookup | "speak the Nth word in the entry summary for '…'" | Wikipedia REST API (`/page/summary/{title}`) |
| Math expression | Message ends with `: <JS expression>` | `new Function` eval — no `eval()` |
| Crew / identity questions | Keywords: manifest, crew, experience, skills, identify … | Claude (full resume injected on demand) |
| Everything else | — | Claude (crew summary always in system prompt) |

---

## Setup

```bash
npm install
```

Create a `.env` file:

```
ANTHROPIC_API_KEY=sk-ant-...
NEON_CODE=your_neon_code_here
```

Update `crew-manifest.js` with your resume and a short summary.

---

## Usage

```bash
# Run the full authentication client
node neon-client.js

# Probe raw WebSocket frames without responding (useful for debugging)
node probe.js
```

---

## Project Structure

```
neon-client.js     # Main WebSocket client and checkpoint router
crew-manifest.js   # Vessel code, crew summary, and full resume
wikipedia.js       # Wikipedia REST API word-position lookup
probe.js           # Raw frame inspector (no responses sent)
```
