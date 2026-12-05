"use client";

import React from "react";
import { FACTION_ORDER, FACTIONS } from "@/lib/simEngine";
import { FactionId, WorldSeedSnapshot } from "@/lib/types";
import { Civ5Medallion } from "./Civ5Medallion";

interface LobbyScreenProps {
  seed: WorldSeedSnapshot;
  loadingSeed: boolean;
  roomCode: string;
  onRoomCodeChange: (code: string) => void;
  onSelectLeader: (id: FactionId) => void;
  onBackToTitle?: () => void;
}

export function LobbyScreen({
  seed,
  loadingSeed,
  roomCode,
  onRoomCodeChange,
  onSelectLeader,
  onBackToTitle,
}: LobbyScreenProps) {
  return (
    <div
      className="w-full flex-1 min-h-0 flex flex-col justify-center overflow-y-auto lg:overflow-hidden"
      style={{
        background:
          "radial-gradient(circle at 50% 10%, #22384f 0%, #142232 70%, #0e1722 100%)",
      }}
    >
      <div className="w-full max-w-7xl mx-auto p-3 flex-1 flex flex-col justify-center gap-2.5 min-h-0">
        <div className="civ-panel rounded-2xl px-4 py-2.5 space-y-2 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 flex-wrap">
              {onBackToTitle && (
                <button
                  type="button"
                  onClick={onBackToTitle}
                  className="text-xs font-extrabold px-2.5 py-1 rounded-lg bg-amber-900/10 hover:bg-amber-900/20 border border-amber-700/30 text-amber-950 cursor-pointer"
                >
                  ← Title
                </button>
              )}
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="civ-serif text-xl font-black tracking-tight text-slate-900">
                    CHOOSE YOUR AI LEADER
                  </h1>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-400 font-bold">
                    Turn-Based • 120 Months •{" "}
                    {loadingSeed
                      ? "Grounding Live News..."
                      : seed.groundedWithSearch
                        ? "Auto-Seeded via Google Search"
                        : "World Ready"}
                  </span>
                </div>
                <p className="text-xs text-slate-700 mt-0.5">
                  Compare each leader&apos;s <strong>Pros &amp; Cons</strong>.
                  Gemini plays the other 5 leaders live on the hex map.
                </p>
              </div>
            </div>

            <label className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-amber-700/40 bg-amber-50/80 font-mono text-xs font-bold text-amber-950">
              <span>Room:</span>
              <input
                type="text"
                value={roomCode}
                onChange={(e) =>
                  onRoomCodeChange(
                    e.target.value
                      .toUpperCase()
                      .replace(/[^A-Z0-9]/g, "")
                      .slice(0, 8)
                  )
                }
                className="w-16 bg-white border border-amber-400 rounded px-1.5 py-0.5 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-amber-600"
                aria-label="Multiplayer Room Code"
              />
            </label>
          </div>

          {/* BRIEF HOW TO PLAY & WIN/LOSS BRIEFING */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-1.5 border-t border-amber-700/20 text-[11px]">
            <div className="rounded-lg bg-amber-50/90 border border-amber-300 px-2.5 py-1">
              <span className="font-extrabold text-amber-950">
                🪙 Operating Revenue:
              </span>{" "}
              <span className="text-slate-800">
                Every <strong>Data Center</strong> (+$0.3B/mo) &amp;{" "}
                <strong>Skill</strong> grows monthly Funds — or Pitch Investors.
              </span>
            </div>
            <div className="rounded-lg bg-emerald-50/90 border border-emerald-300 px-2.5 py-1">
              <span className="font-extrabold text-emerald-900">
                🏆 2 Ways to Win:
              </span>{" "}
              <span className="text-emerald-950">
                Hit <strong>100% Breakthrough</strong> OR unlock{" "}
                <strong>Universal Basic Income + 98% Public Trust</strong>!
              </span>
            </div>
            <div className="rounded-lg bg-rose-50/90 border border-rose-300 px-2.5 py-1">
              <span className="font-extrabold text-rose-900">
                ⚠️ Avoid Game Over:
              </span>{" "}
              <span className="text-rose-950">
                Don&apos;t hit <strong>$0B Funds</strong>,{" "}
                <strong>0% Public Trust</strong>, or{" "}
                <strong>0% Board Trust</strong> — use{" "}
                <strong>Video Calls</strong>!
              </span>
            </div>
          </div>
        </div>

        {/* 6 LEADER CARDS (CIV V PARCHMENT & GOLD 3x2 SHOWCASE) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 min-h-0">
          {FACTION_ORDER.map((id) => {
            const f = FACTIONS[id];
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectLeader(id)}
                className="text-left civ-panel hover:border-amber-500 hover:-translate-y-0.5 hover:shadow-xl rounded-2xl p-2.5 flex flex-col justify-between gap-1.5 cursor-pointer transition"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5">
                    <Civ5Medallion faction={f} sizeClass="w-11 h-11" />
                    <div className="min-w-0">
                      <div className="civ-serif text-sm font-black text-slate-900 truncate">
                        {f.leader}
                      </div>
                      <div
                        className="text-xs font-bold truncate"
                        style={{ color: f.color }}
                      >
                        {f.name} • {f.hq}
                      </div>
                    </div>
                  </div>
                  <div className="rounded-lg bg-emerald-50/90 border border-emerald-300/80 px-2 py-1">
                    <span className="text-[11px] font-extrabold text-emerald-800">
                      PROS:
                    </span>{" "}
                    <span className="text-[11px] text-emerald-950">
                      {f.pros}
                    </span>
                  </div>
                  <div className="rounded-lg bg-amber-50/90 border border-amber-300/80 px-2 py-1">
                    <span className="text-[11px] font-extrabold text-amber-800">
                      CONS:
                    </span>{" "}
                    <span className="text-[11px] text-amber-950">{f.cons}</span>
                  </div>
                </div>
                <div className="pt-1.5 border-t border-amber-700/20 flex items-center justify-between text-xs">
                  <span className="font-mono text-slate-700 font-semibold">
                    ${f.startingFunds}B • {f.startingCompute} Compute
                  </span>
                  <span
                    className="font-extrabold px-2.5 py-1 rounded-lg text-white border-b-2 border-black/25 shadow-xs"
                    style={{ backgroundColor: f.color }}
                  >
                    Play {f.first} →
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
