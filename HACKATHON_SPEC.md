# THE GREAT AI RACE (10 Years • 120 Monthly Steps: 2026 → 2035) — Complete Hackathon Build Spec

> **Tone & Vibe:** **Playful, cheeky, lighthearted Silicon Valley satire** (*Silicon Valley* HBO × *Civilization V* × *Universal Paperclips*) — NOT a grim military war game!
>
> **STRICT ZERO-ACRONYM UI RULE:** **NEVER use cryptic acronyms anywhere in the user interface!**
> - Write **`Data Center`** (or `+ Build` on tiny hex badges) — **NEVER `DC`!**
> - Write **`Compute`** — **NEVER `PF`!**
> - Write **`Talent`** — **NEVER `HR`!**
> - Write **`Research`** — **NEVER `OPS` or `RP`!**
> - Write **`Investors`** — **NEVER `VCs`!**
> - Write **`Self-Improving AI`** — **NEVER `RSI`!**
> - Write **`Universal Basic Income`** — **NEVER `UBI`!**
> - Write **`China`**, **`America`**, **`Europe`**, **`Southeast Asia`** — **NEVER `CN`, `US`, `EU`, `SEA`!**
> - Write **`Voice: ON`** — **NEVER `TTS: ON`!**
> - Write leader **first names** (`Liang`, `Demis`, `Sam`, `Dario`, `Elon`, `Jensen`, `Arthur`, `Jack`) — **NEVER two-letter codes (`DM`, `DS`, `OA`)!**

---

## 1. Hackathon Context & Judging Criteria (Google · Google DeepMind · 65 Labs)

### What to Show (3-Minute Walkthrough Video + Live Deployed App)
- **Show one cohesive working flow** end-to-end on the **deployed HTTPS project**.
- **Make it clear where Gemini helps** and **what the user can do when it works**.

### 4 Judging Pillars
1. **Use of Gemini and Google services:**
   - **Gemini Multimodal (Audio + Vision):** Face-to-face **Board & Rival Video Call Judge** — evaluates the player's spoken pitch + vocal tone + eye-contact/facial sincerity on webcam (`0–100% Sincerity Score`) to swing **Public Trust**, **Board Trust**, or close a **Company Merger**.
   - **7 Parallel Gemini Agents (`Promise.all`):** Each rival AI company runs as its own independent Gemini agent with an **always-visible private Thought Trace** on the main screen (with automatic batched fallback if a `429` rate limit ever occurs).
   - **Gemini + Google Search Grounding (Automatic on Load — No Sync Button!):** Automatically runs on lobby load (`/api/seed-world`) to pull today's live date, real AI/semiconductor headlines, live stock prices (`NVIDIA`, `Google`, `TSMC`, `Alibaba`), and **real-world starting factors** (chip export rules, power grid bottlenecks, open-source efficiency wave).
   - **Gemini Text-to-Speech (`gemini-2.5-flash-preview-tts`) + Animated Broadcast Portraits:** Live **News Anchor** reading breaking headlines aloud + rival leader spoken replies on video calls (~1.5s response, no slow 60s video generation lag!).
   - **Gemini Image Generation (`gemini-2.5-flash-image-preview`):** Generates lighthearted editorial front-page illustrations for **The Daily Prompt** newspaper.
   - **Google Cloud Run:** Deployed as a single Next.js standalone Docker container with out-of-the-box HTTPS.
2. **Technical Merit ("Explain a hard part you got working and how you checked it"):**
   - **Hard part:** Neuro-Symbolic Real-Time Engine — keeping 7 parallel Gemini agents + live video-call negotiations from making illegal non-adjacent Data Center builds, overspending cash, or falling for prompt-injection during video calls.
   - **How we checked it (`npm run eval` CLI Script — NO Proof button in the UI):** Automated CLI test script (`scripts/run-eval.ts`) simulating 20 multi-agent rounds + 5 video-call jailbreak attempts (`0% illegal moves`, `100% valid structured verdicts`).
3. **Execution:** Full end-to-end playable flow running live on the deployed Cloud Run HTTPS URL.
4. **Wow Factor:** Watching 7 rival CEOs think in real time, watching their Data Centers pop onto the hex map with live animations, and jumping on a live webcam + mic call where Gemini judges whether your apology looks sincere or shady!

---

## 2. Screen Layout (Single-Page `100vh` Non-Scrollable 3-Column HUD)

- **Theme:** **Crisp White Editorial Theme** (`#f8fafc` background, `#ffffff` cards, `#e2e8f0` borders, `#0f172a` ink).
- **Screen 1 — Leader Selection Lobby:**
  - Auto-grounded **Starting World Snapshot** banner showing the starting date + 4 real-world starting factors (no Sync button!).
  - 8 Leader Cards with **Civilization V-style Gold Medallion Portraits**, **First & Last Name**, **Company**, and explicit **`PROS`** & **`CONS`** in plain English.
- **Screen 2 — Locked Single-Viewport 3-Column Game Screen (`h-screen overflow-hidden`, ZERO Page Scrolling!):**
  - **Top Bar:**
    - **Top-Left Highlighted Player Medallion** (`YOU` + Leader Name + Company — locked for the whole match, no Switch Leader button, no Pause/1x/2x buttons, no Proof button).
    - **Plain-English Resource Pills:** `Funds ($B)` • `Talent` • `Compute` • `Research` • `Public Trust (%)` • `Board Trust (%)` • `Breakthrough (%)`
    - **Monthly Timeline (`10 Years × 12 Months = 120 Months`):** Starts `Jan 2026` → ends `Dec 2035` (`Month 1 of 120`, advancing **1 Month every ~2.5 seconds** smoothly!).
  - **LEFT COLUMN (3 cols) — Dedicated `MEDIA & DATA CENTER BUILDER`:**
    1. **Live News TV:** Animated Anchor portrait + voice waveform + `Voice: ON/Muted` toggle + live stock ticker.
    2. **The Daily Prompt Newspaper:** Generated editorial illustration + witty headline + lead story.
    3. **Selected Hex Tile Builder:** Plain-English regional power/chip specs + **`Build Data Center`** button.
  - **CENTER COLUMN (6 cols) — Unobstructed Zoomable Hex Map (Top) + 3 Simple Actions + Longer 6-Stage Tech Tree (Bottom):**
    - **Top:** **28×15 Zoomable & Pannable Civilization V Hex World Map** (mouse wheel zoom + drag pan + `+ / − / Reset`). Displays leader **first names** (`Liang`, `Demis`, `Sam`, `Dario`, `Elon`, `Jensen`, `Arthur`, `Jack`), pulsing green **`+ Build`** adjacent plots, and **live animated rings & banners** when rivals build a Data Center or merge!
    - **Regional Geography Specs (Plain English):**
      - **China Grid:** Cheap Electricity (`$3B` per Data Center), Export-Capped Chips (`+10 Compute`).
      - **America Grid:** Top Frontier Chips (`+18 Compute`), Expensive Power Grid (`$7B` per Data Center; `$5B` for Elon).
      - **Europe Grid:** Clean Green Power (`$6B` per Data Center, `+14 Compute`, `+4% Public Trust`).
      - **Southeast Asia (Neutral Ground):** Open to ALL companies (`$5B` per Data Center, `+16 Compute`, zero chip restrictions!).
    - **Middle Strip — ONLY 3 Simple, Accessible Action Buttons:**
      1. **`1. Pitch Investors for Cash`** (`+$12B Funds, +20 Talent`)
      2. **`2. Pace the Frontier`** (`+18% Public Trust` — slows race to calm public anger)
      3. **`3. Sneaky Talent Poach`** (`-$4B` → `+40 Talent`, or spicy scandal if caught!)
    - **Bottom — Longer 5-Stage Connected Capability Tree Starting with "Literature Reviews" (4 Domains × 5 Stages = 20 Connected Nodes across 120 Months!):**
      - Always visible right below the map (horizontally scrollable inside its own clean track box while the outer `100vh` page never scrolls), with **SVG bezier dependency curves** and **cross-domain prerequisites**:
        1. **Finance Domain (`+Funds`, risks job-loss anger at high tiers):**
           `Lit Review: Finance` → `Automated Bookkeeping` → `Algorithmic Trading (+$2B)` → `Corporate Strategy Agents (+$4B, −10% Trust)` → `Autonomous Wealth Funds (+$7B, −15% Trust)`
        2. **Coding Domain (Speeds up Compute & Research):**
           `Lit Review: Coding` → `Automated Debugging` → `Full-Stack Software Agents` → `Chip & Data Center Design (+22 Compute)` → `Self-Improving Code (3x Research Speed!)`
        3. **Mathematics Domain (Drives Frontier Breakthrough % & Global Grid):**
           `Lit Review: Mathematics` → `Theorem Proving` → `Energy & Grid Optimization (Build Data Centers Anywhere!)` → `Automated Science` *(requires Theorem Proving + Full-Stack Agents)* → **`Superintelligence (100% Breakthrough Win!)`** *(requires Automated Science + Self-Improving Code)*
        4. **Empathy Domain (`+Public Trust`, blocks spying & heals job-loss anger):**
           `Lit Review: Empathy` → `Empathetic Tutors & Care (+12% Trust)` → `Honest & Transparent Minds (Blocks Spying)` → `Healthcare & Wellbeing (+18% Trust)` → **`Universal Basic Income (+30% Trust → Global Trust Win!)`**
  - **RIGHT COLUMN (3 cols) — Always-Visible `8 COMPANY MINDS & MERGERS` (`min-w-0 w-full` — zero horizontal clipping!):**
    - All 8 leaders' Civ 5 medallions + live Gemini Thought Traces + **`Call / Merge`** button (ensure `grid-cols-1 min-w-0 overflow-hidden` on each row so the `Call / Merge` button and quotes never clip horizontally or vertically!). Opens Webcam + Mic Video Call to pitch a **Company Merger** or defend **Board Trust** / **Public Trust**!

---

## 3. 1-Command Google Cloud Run Deployment

```bash
gcloud run deploy the-great-ai-race \
  --source . \
  --region asia-southeast1 \
  --allow-unauthenticated \
  --max-instances 1 \
  --set-env-vars GEMINI_API_KEY="YOUR_KEY"
```
