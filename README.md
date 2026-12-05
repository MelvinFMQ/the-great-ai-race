# The Great AI Race (2026 → 2035)

> **Six AI Titans • Ten Years • 120 Monthly Turns • One Singularity**
> *Civilization V* + *Risk* grand strategy meets Silicon Valley satire — powered end-to-end by **Google Gemini** (`gemini-3.5-flash-lite`, `gemini-2.5-flash-preview-tts`, and multimodal webcam vision).

🎥 **[Watch the Live Gameplay Walkthrough Video (Google Drive)](https://drive.google.com/file/d/1bsNvs4nS3JvtoGBfDORxbjOKdCmnG5ra/view?usp=sharing)**

![Title Screen](docs/screenshots/01-title.png)

---

## What I Built

**The Great AI Race (2026–2035)** is a turn-based strategy war room built with **Next.js 15**, **React 19**, **Tailwind CSS v4**, and **`@google/genai`**. Lead one of **6 major AI labs** (**OpenAI**, **DeepSeek**, **Google DeepMind**, **Anthropic**, **xAI**, or **Meta AI**) across 120 months from January 2026 to December 2035:

- **6 Playable AI Titans with Real Economics:** Standalone frontier labs (**OpenAI**, **xAI**, **Anthropic**) burn cash fast (`-$0.7B` to `-$1.1B/mo`) in exchange for elite starting Talent, while ad/cloud giants (**Google DeepMind**, **Meta AI**) and lean quant ops (**DeepSeek**) start cashflow-positive.
- **Colourful Global Hex Map, Multi-Month Builds & Ocean Sea-Cables:** Expand Data Centers across **U.S. / America**, **Europe**, **China**, **Southeast Asia**, **South America**, **Africa**, and **Oceania**. Builds take **2–10 months** depending on faction & region (Elon's Memphis Speed = `2m`, China = `3m`) with live construction progress bars — and reaching coastal cable hubs unlocks **Undersea Fiber Cable** jumps across oceans.
- **Risk-Style Rival Turns, Auto-Zoom & Live LLM Thought Traces:** Five `gemini-3.5-flash-lite` rivals take turns one by one. The map smoothly auto-zooms onto every rival move while each CEO speaks in their own distinct **Gemini TTS** voice (`Puck`, `Fenrir`, `Charon`, `Orus`, `Alnilam`, `Enceladus`), prefetched in parallel and played sequentially — with a scrollable **LLM Thought Trace** history for every leader.
- **7-Era, 30-Skill Branching Tech Tree:** Research real frontier tracks spanning **Tactile & Force Sensors**, **Dexterous Force Hands**, **General-Purpose Humanoids**, **De Novo Protein Design**, **Robotic Wet Labs**, **Pan-Cancer Immunotherapy (Cure Cancer)**, **Clean Fusion Plasma AI**, **Orbital Solar Data Centers**, and **Aligned Superintelligence**.
- **AI Influencer Live + 𝕏 Frontier Wire + Data Center Queue:** An animated 8-bit AI Influencer broadcasts live alerts, Gemini writes satirical **𝕏 Feed** recaps of all 6 players' moves each month, a live **Data Center Construction Queue** tracks every active build, and a rotating **9-card Executive Action Deck** replaces every action card you play.
- **Live Webcam Video Call Judge + 👍 Gesture Detector:** Pitch directly into your webcam & microphone to defend Board Trust or negotiate tough 2-round **Company Mergers** (rivals push back skeptically and require `score >= 78` with concrete terms). Mouth animations sync directly to live Gemini TTS audio, and a live **Gemini Vision Gesture Detector** spots **👍 Thumbs Up (`+6% Board Trust`)** and **✌️ Peace (`+5% Public Trust`)** in real time.
- **AI 2027 & Paperclip Maximizer Scenarios:** Navigate forecast milestones (*Agent-2 Recursive R&D*, *Weights Exfiltration Scare*, *Paperclip Maximizer Reward-Hacking Glitches*) with two paths to victory: **100% Superintelligence Breakthrough** or **Universal Basic Income + 98% Public Trust**.

---

## Screenshots

### 6-Leader Lobby & Real AI Lab Economics
![6-Leader Lobby](docs/screenshots/02-lobby.png)

### Colourful Regional Hex Map, Multi-Month Data Center Builds & Ocean Sea-Cables
![Global Hex Map](docs/screenshots/03-map.png)

### Risk-Style Auto-Zoom Rival Turns, Distinct Voices & Scrollable LLM Thought Traces
![Risk-Style Rival Turn](docs/screenshots/04-risk-turn.png)

### 7-Era, 30-Skill Branching Tech Tree (Robotics, Force Sensors, Biotech & Cancer Cure)
![Branching Tech Tree](docs/screenshots/05-tech-tree.png)

### Live Multimodal Webcam Video Call Merger Judge + 👍 Gesture Detector
![Live Video Call Judge](docs/screenshots/07-videocall.png)

### October 2035 Endgame Countdown (`/?endgame=1`)
![2035 Endgame Mode](docs/screenshots/08-endgame.png)

---

## What Judges Should Look At

1. **Multi-Agent Gemini + Neuro-Symbolic Guardrails (`npm run eval`):** Every rival LLM proposal is verified by a deterministic rules engine — **100% of adversarial illegal moves blocked (66/66)** and **100% of video-call prompt-injection jailbreaks blocked (5/5)**.
2. **Parallel-Prefetched Multi-Voice Gemini TTS:** All 5 rival `/api/tts` calls fire in parallel and play sequentially with zero lag, synced to auto-zoomed map animations and Video Call lip-sync.
3. **Multimodal Webcam Judge + Real-Time Gesture Detection:** Live audio + video sincerity evaluation (`/api/video-call`) plus live webcam 👍/✌️ gesture detection (`/api/gesture`).
4. **Instant Endgame Demo Mode:** Open `http://localhost:3005/?endgame=1` to jump directly to October 2035 (3 months left) and test the victory/endgame flows in 1 click.

---

## Quick Start (Local Development)

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and add your Gemini API key:
   ```bash
   cp .env.example .env.local
   ```
   > **Note:** Never commit `.env.local` or any API keys. `.env.local` is gitignored by default.
3. Run the development server:
   ```bash
   npx next dev -p 3005
   ```
4. Run the neuro-symbolic & prompt-injection evaluation suite:
   ```bash
   npm run eval
   ```

---

## Demo Walkthrough & Civilization V Launch Trailer

- **Live Gameplay Walkthrough Video:** https://drive.google.com/file/d/1bsNvs4nS3JvtoGBfDORxbjOKdCmnG5ra/view?usp=sharing
- **Civ V Launch Trailer Storyboard:** See [TRAILER_STORYBOARD.md](./TRAILER_STORYBOARD.md) for the complete 7-scene shot-by-shot adaptation of the *Sid Meier's Civilization V* Launch Trailer for **The Great AI Race**.
