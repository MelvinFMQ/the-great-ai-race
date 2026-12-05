"use client";

import React, { useEffect, useState } from "react";
import { GameBoard } from "@/components/GameBoard";
import { LobbyScreen } from "@/components/LobbyScreen";
import { TitleScreen } from "@/components/TitleScreen";
import { createInitialGameState, DEFAULT_WORLD_SEED } from "@/lib/simEngine";
import { FactionId, GameState, WorldSeedSnapshot } from "@/lib/types";

type ScreenMode = "title" | "lobby" | "game";

export default function HomePage() {
  const [screen, setScreen] = useState<ScreenMode>("title");
  const [seed, setSeed] = useState<WorldSeedSnapshot>(DEFAULT_WORLD_SEED);
  const [loadingSeed, setLoadingSeed] = useState(true);
  const [roomCode, setRoomCode] = useState("PLAY");
  const [gameState, setGameState] = useState<GameState | null>(null);

  useEffect(() => {
    let active = true;
    async function loadSeed() {
      try {
        const res = await fetch("/api/seed-world");
        if (!res.ok) return;
        const data = (await res.json()) as WorldSeedSnapshot;
        if (active && data?.leadHeadline) {
          setSeed(data);
        }
      } catch {
        // Keep default world seed
      } finally {
        if (active) setLoadingSeed(false);
      }
    }
    loadSeed();

    // Truncated Endgame Test Mode: http://localhost:3005/?endgame=1
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("endgame") === "1") {
        const seatParam = params.get("seat") as FactionId | null;
        const seat: FactionId =
          seatParam &&
          ["deepseek", "deepmind", "openai", "anthropic", "xai", "meta"].includes(
            seatParam
          )
            ? seatParam
            : "openai";
        const base = createInitialGameState(seat, "ENDGAME", DEFAULT_WORLD_SEED);
        const endgameSkills = base.skills.map((s) =>
          s.id === "agi_singularity" || s.id === "basic_income"
            ? { ...s, unlocked: false }
            : { ...s, unlocked: true }
        );
        const endgameState: GameState = {
          ...base,
          monthIndex: 117, // Oct 2035 — 3 months left!
          funds: 42,
          talent: 320,
          compute: 260,
          research: 650,
          trust: 92,
          board: 88,
          breakthrough: 94,
          skills: endgameSkills,
          tvHeadline:
            "FINAL STRETCH — OCTOBER 2035! Unlock Aligned Superintelligence (100% Brk) or Universal Basic Income (98% Trust) to WIN!",
          liveActivity: "Endgame Test Mode (Oct 2035 • 3 Months Left)",
          newspaper: {
            ...base.newspaper,
            edition: 118,
            headline: "FINAL COUNTDOWN TO 2035 SINGULARITY!",
            body: "All six AI titans stand on the brink of Aligned Superintelligence and Universal Basic Income with just 3 months remaining.",
          },
        };
        setGameState(endgameState);
        setScreen("game");
      }
    }

    return () => {
      active = false;
    };
  }, []);

  const handleStartGame = (seat: FactionId) => {
    const fresh = createInitialGameState(seat, roomCode || "PLAY", seed);
    setGameState(fresh);
    setScreen("game");
  };

  if (screen === "title") {
    return (
      <TitleScreen
        seed={seed}
        loadingSeed={loadingSeed}
        onStartCampaign={() => setScreen("lobby")}
      />
    );
  }

  if (screen === "lobby" || !gameState) {
    return (
      <LobbyScreen
        seed={seed}
        loadingSeed={loadingSeed}
        roomCode={roomCode}
        onRoomCodeChange={setRoomCode}
        onSelectLeader={handleStartGame}
        onBackToTitle={() => setScreen("title")}
      />
    );
  }

  return (
    <GameBoard
      initialState={gameState}
      seed={seed}
      onRestart={handleStartGame}
      onReturnToLobby={() => setScreen("lobby")}
    />
  );
}
