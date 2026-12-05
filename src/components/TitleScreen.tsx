"use client";

import React from "react";
import { FACTION_ORDER, FACTIONS } from "@/lib/simEngine";
import { WorldSeedSnapshot } from "@/lib/types";
import { Civ5Medallion } from "./Civ5Medallion";

interface TitleScreenProps {
  seed: WorldSeedSnapshot;
  loadingSeed: boolean;
  onStartCampaign: () => void;
}

export function TitleScreen({
  seed,
  loadingSeed,
  onStartCampaign,
}: TitleScreenProps) {
  return (
    <div
      className="w-full flex-1 min-h-0 flex flex-col items-center justify-center p-4 relative overflow-hidden"
      style={{
        background:
          "radial-gradient(circle at 50% 20%, #243b55 0%, #141e30 65%, #0c1320 100%)",
      }}
    >
      {/* Subtle decorative hex grid pattern in background */}
      <svg
        className="absolute inset-0 w-full h-full opacity-10 pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="titleHex"
            width="56"
            height="48"
            patternUnits="userSpaceOnUse"
          >
            <polygon
              points="28,2 54,14 54,34 28,46 2,34 2,14"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#titleHex)" />
      </svg>

      {/* Main Art Deco Civ V Game Crest Card */}
      <div className="relative z-10 max-w-4xl w-full civ-panel rounded-3xl p-6 sm:p-8 text-center space-y-5 shadow-2xl border-[3px] border-amber-500/80">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-900/10 border border-amber-700/30 text-amber-900 text-xs font-extrabold tracking-widest uppercase">
          <span>✦</span>
          <span>
            10-Year Turn-Based Strategy • January 2026 → December 2035
          </span>
          <span>✦</span>
        </div>

        <div className="space-y-1.5">
          <h1 className="civ-serif text-4xl sm:text-5xl font-black tracking-tight text-slate-900 drop-shadow-xs">
            THE GREAT AI RACE
          </h1>
          <p className="text-sm sm:text-base font-semibold text-amber-900/80 max-w-2xl mx-auto">
            A Civ V + Risk strategy game where 6 AI titans race from{" "}
            <strong>2026 to 2035</strong>. Every month you pick 1 move, then
            each rival takes an animated, voice-narrated turn on the world map.
          </p>
        </div>

        {/* All 5 Leader Medallions Showcase */}
        <div className="flex flex-wrap items-center justify-center gap-3 py-1.5">
          {FACTION_ORDER.map((id) => {
            const f = FACTIONS[id];
            return (
              <div
                key={id}
                className="flex flex-col items-center gap-1 group"
              >
                <div className="transition-transform duration-200 group-hover:-translate-y-1">
                  <Civ5Medallion faction={f} sizeClass="w-12 h-12 sm:w-14 sm:h-14" />
                </div>
                <span className="text-[11px] font-black text-slate-800">
                  {f.first}
                </span>
              </div>
            );
          })}
        </div>

        {/* CRYSTAL-CLEAR 4-PART GAME DYNAMICS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-left text-xs">
          <div className="rounded-xl bg-amber-50/90 border border-amber-300 p-2.5 space-y-1">
            <div className="font-black text-amber-950 uppercase tracking-wide flex items-center gap-1.5">
              <span>🗺️</span> <span>1. Expand &amp; Earn</span>
            </div>
            <p className="text-slate-700 leading-snug">
              Click green hexes to build <strong>Data Centers</strong> for
              Compute &amp; monthly revenue. China has cheap power ($3B),
              America has top chips ($7B), Southeast Asia is neutral ($5B).
            </p>
          </div>

          <div className="rounded-xl bg-indigo-50/90 border border-indigo-300 p-2.5 space-y-1">
            <div className="font-black text-indigo-950 uppercase tracking-wide flex items-center gap-1.5">
              <span>🌳</span> <span>2. Branching Tech Tree</span>
            </div>
            <p className="text-slate-700 leading-snug">
              Research 30 branching breakthroughs: <strong>Tactile Force
              Sensors</strong>, <strong>Humanoid Robotics</strong>,{" "}
              <strong>Biotech &amp; Cancer Cure</strong>, Custom Silicon, and
              Alignment.
            </p>
          </div>

          <div className="rounded-xl bg-sky-50/90 border border-sky-300 p-2.5 space-y-1">
            <div className="font-black text-sky-950 uppercase tracking-wide flex items-center gap-1.5">
              <span>🎥</span> <span>3. Live Video Calls</span>
            </div>
            <p className="text-slate-700 leading-snug">
              Pitch into your <strong>webcam &amp; mic</strong>! Gemini judges
              your eye contact &amp; terms — rivals push back hard before
              agreeing to a <strong>Merger</strong>.
            </p>
          </div>

          <div className="rounded-xl bg-emerald-50/90 border border-emerald-300 p-2.5 space-y-1">
            <div className="font-black text-emerald-950 uppercase tracking-wide flex items-center gap-1.5">
              <span>🏆</span> <span>4. Win or Survive</span>
            </div>
            <p className="text-slate-700 leading-snug">
              Win via <strong>100% Breakthrough</strong> OR{" "}
              <strong>Universal Basic Income + 98% Trust</strong>. Don&apos;t
              hit $0B Funds, 0% Public Trust, or 0% Board Trust!
            </p>
          </div>
        </div>

        {/* CTA Button */}
        <div className="pt-2 flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={onStartCampaign}
            className="civ-serif px-8 py-3.5 rounded-2xl bg-gradient-to-b from-amber-400 to-amber-600 hover:from-amber-300 hover:to-amber-500 text-slate-950 font-black text-lg tracking-wide border-2 border-amber-800 border-b-4 active:border-b-2 active:translate-y-0.5 shadow-lg cursor-pointer transition"
          >
            CHOOSE YOUR LEADER →
          </button>
          <span className="text-[11px] font-semibold text-slate-500">
            {loadingSeed
              ? "Seeding world headlines via Google Search..."
              : seed.groundedWithSearch
                ? `World Grounded Live • ${seed.marketBaseline}`
                : `World Ready • ${seed.marketBaseline}`}
          </span>
        </div>
      </div>
    </div>
  );
}
