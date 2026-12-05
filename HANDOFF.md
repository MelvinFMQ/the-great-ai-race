# HANDOFF — The Great AI Race (2026 → 2035)

This folder (`Google Hackathon`) contains the complete finalized design and interactive UI prototype for **The Great AI Race**, ready to build on the hackathon Antigravity account + \$25/\$50 GCP credits.

## Files in This Folder
- **`HACKATHON_SPEC.md`** — Full game mechanics, judging criteria mapping, zero-acronym UI rules, 8-leader roster, regional geography physics, 20-node Literature Review Skill Tree, and Cloud Run deployment spec.
- **`mockup_reference.html`** — Working single-page interactive HTML/Tailwind prototype of the exact 3-column White-Theme layout (open in any browser to preview).

---

## Step 1: Copy-Paste Prompt for Your Hackathon Antigravity Account

1. Switch to your hackathon Antigravity account and open `c:\Users\melvi\OneDrive\Desktop\Google Hackathon` as your **active workspace**.
2. Paste **one** of the two prompts below:

### Option A — Single Builder (Fastest, Zero Merge Overhead)
> `Read HACKATHON_SPEC.md and mockup_reference.html in this workspace. Scaffold and build the complete Next.js (App Router, TypeScript, Tailwind CSS) + @google/genai application in this folder, matching the exact 3-column single-viewport white-theme layout, zero-acronym labels, 120-month loop, 20-node Literature Review Skill Tree, 7 parallel Gemini agents, Gemini Text-to-Speech Anchor, and live Webcam + Mic Video Call Sincerity Judge. Include scripts/run-eval.ts (npm run eval) and a Cloud Run Dockerfile, then verify npm run build and npm run eval pass.`

### Option B — Using `/swarm` (2 Parallel Builders)
> `/swarm Read HACKATHON_SPEC.md and mockup_reference.html in this workspace. Use 2 parallel workers with shared workspaces: Worker 1 builds the Neuro-Symbolic simEngine.ts (120-month loop, 28x15 hex adjacency & regional geography, 20-node Literature Review Skill Tree, mergers) + scripts/run-eval.ts; Worker 2 builds the @google/genai API routes (/api/seed-world, /api/ai-wave with 7 parallel agents + 429 fallback, /api/video-call multimodal sincerity judge, /api/tts, /api/frontpage) + Cloud Run Dockerfile. Then wire the 3-column white-theme UI matching mockup_reference.html and verify npm run build and npm run eval pass.`

---

## Step 2: Environment & Local Verification

Create `.env.local` in this folder with your hackathon account's Gemini API key:
```env
GEMINI_API_KEY=your_hackathon_gemini_api_key
GEMINI_TEXT_MODEL=gemini-2.5-flash
GEMINI_TTS_MODEL=gemini-2.5-flash-preview-tts
GEMINI_IMAGE_MODEL=gemini-2.5-flash-image-preview
```

Run locally:
```bash
npm install
npm run eval
npm run dev
```

---

## Step 3: Deploy to Google Cloud Run (Required for Live HTTPS + Webcam/Mic)

From **Google Cloud Shell** (or a terminal logged into your hackathon GCP project):
```bash
gcloud run deploy the-great-ai-race \
  --source . \
  --region asia-southeast1 \
  --allow-unauthenticated \
  --max-instances 1 \
  --set-env-vars GEMINI_API_KEY="YOUR_HACKATHON_GEMINI_API_KEY"
```
*(Use `--max-instances 1` so in-memory multiplayer rooms stay synced on one container.)*

---

## Step 4: 3-Minute Demo Video / Live Pitch Flow
1. **0:00–0:35 — Lobby (Auto-Grounded via Google Search):** Show today's starting date (`Jan 2026`, `120 months`), real-world starting factors (China cheap electricity vs. America top chips vs. Southeast Asia neutral ground), and the 8 Civilization V-style leader medallions with clear **Pros & Cons**. Pick a leader (e.g., **Liang • DeepSeek** or **Demis • Google DeepMind**).
2. **0:35–1:30 — Live 3-Column War Room:** Point out the **7 parallel Gemini agents** thinking live on the right, watch a rival build a Data Center with a live board ripple, click a green `+ Build` adjacent hex in **Southeast Asia** to expand your border, and unlock **`Lit Review: Finance`** / **`Lit Review: Coding`** in the connected Skill Tree. Hear the **Gemini Text-to-Speech News Anchor** react on **Live News TV**.
3. **1:30–2:25 — The Wow Moment (Video Call Sincerity Judge + Merger):** Trigger a **Sneaky Talent Poach** scandal (or click **`Call / Merge`** on a rival CEO / **`Video Call Board`**). Pitch live into your **webcam + mic** — show Gemini scoring your eye contact, facial expression, and tone (`0–100% Sincerity Score`) to either rescue **Public Trust / Board Trust** or close a **Company Merger** on the map.
4. **2:25–3:00 — Technical Merit:** Explain the **Neuro-Symbolic Engine** (7 parallel Gemini agents + multimodal video judge proposing actions, validated by deterministic TypeScript rules so `0%` illegal non-adjacent or overspend moves ever happen) and show `npm run eval` passing (`0% illegal moves`, `100% jailbreak pitches blocked`).
