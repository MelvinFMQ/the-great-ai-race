# The Great AI Race (2026 → 2035)

> **10 Years • 120 Monthly Steps • 8 Rival AI Empires**
> Playful Silicon Valley satire meets *Civilization V* grand strategy, powered end-to-end by **Google Gemini**.

Built with **Next.js 15**, **React 19**, **Tailwind CSS v4**, and **`@google/genai`**.

---

## Core Gemini Features

- **7 Parallel Gemini Rival Agents (`Promise.all`)**: Seven independent AI CEOs (`Liang`, `Demis`, `Sam`, `Dario`, `Elon`, `Jensen`, `Arthur`, `Jack` — whichever 7 you don't pick) reason in real time with always-visible private **Thought Traces** and automatic batched fallback on rate limits.
- **Gemini Multimodal Video Call Judge (Audio + Vision)**: Jump on a live webcam + microphone call to pitch a **Company Merger**, defend **Board Trust**, or win back **Public Trust** — Gemini evaluates spoken pitch, tone, and facial sincerity (`0–100% Sincerity Score`).
- **Automatic Google Search Grounding (`/api/seed-world`)**: Automatically seeds the Lobby with today's date, live AI/semiconductor headlines, live market tickers (`NVIDIA`, `Google`, `TSMC`, `Alibaba`), and 4 real-world starting factors.
- **Gemini Text-to-Speech (`gemini-2.5-flash-preview-tts`)**: Live **News TV** anchor reading breaking headlines aloud + rival leader spoken replies.
- **Gemini Image Generation (`/api/frontpage`)**: Generates satirical editorial front-page illustrations for **The Daily Prompt** newspaper.
- **Neuro-Symbolic Real-Time Engine + Eval Suite (`npm run eval`)**: Enforces legal adjacent Data Center builds, budget constraints, and prompt-injection defense across 20 simulated multi-agent rounds + 5 video-call jailbreak attempts.

---

## Gameplay Overview

- **28×15 Zoomable & Pannable Hex World Map**: Expand across **America**, **China**, **Europe**, and neutral **Southeast Asia** with distinct regional power/chip trade-offs.
- **3 Core Executive Actions**: `Pitch Investors for Cash`, `Pace the Frontier`, and `Sneaky Talent Poach`.
- **20-Node Connected Capability Tree (4 Domains × 5 Stages)**: Research across **Finance**, **Coding**, **Mathematics**, and **Empathy** — from *Literature Reviews* all the way to **Superintelligence** (`100% Breakthrough Win`) or **Universal Basic Income** (`Global Trust Win`).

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
   npm run dev
   ```
4. Run the neuro-symbolic & prompt-injection evaluation suite:
   ```bash
   npm run eval
   ```

---

## Civilization V Launch Trailer Adaptation

See [TRAILER_STORYBOARD.md](./TRAILER_STORYBOARD.md) for the complete 7-scene shot-by-shot adaptation of the *Sid Meier's Civilization V* Launch Trailer for **The Great AI Race** (rendered locally as `the-great-ai-race-trailer.mp4`, gitignored due to video size).
