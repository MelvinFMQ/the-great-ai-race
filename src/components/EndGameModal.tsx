"use client";

import React from "react";
import { FACTIONS, formatMonthLabel } from "@/lib/simEngine";
import { GameState } from "@/lib/types";
import { Civ5Medallion } from "./Civ5Medallion";

interface EndGameModalProps {
  state: GameState;
  onPlayAgain: () => void;
  onSwitchLeader: () => void;
}

export function EndGameModal({
  state,
  onPlayAgain,
  onSwitchLeader,
}: EndGameModalProps) {
  if (state.status === "playing") return null;

  const isVictory =
    state.status === "won_superintelligence" ||
    state.status === "won_global_trust" ||
    state.status === "finished_2035";

  const myFaction = FACTIONS[state.mySeat];
  const myDataCenters = Object.values(state.hubs).filter(
    (h) => h.owner === state.mySeat
  ).length;
  const mergedCount = Object.values(state.factions).filter(
    (f) => f.mergedInto === state.mySeat
  ).length;
  const unlockedCount = state.skills.filter((s) => s.unlocked).length;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white border-2 border-slate-200 rounded-2xl max-w-lg w-full p-5 shadow-2xl space-y-4">
        <div className="flex items-center gap-3 border-b border-slate-200 pb-3">
          <Civ5Medallion faction={myFaction} sizeClass="w-14 h-14" />
          <div>
            <span
              className={`text-xs font-black uppercase px-2 py-0.5 rounded-full ${
                isVictory
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-rose-100 text-rose-800"
              }`}
            >
              {isVictory ? "Match Complete — Victory!" : "Match Over"}
            </span>
            <h2 className="text-lg font-black text-slate-900 mt-1">
              {myFaction.leader} • {myFaction.name}
            </h2>
            <p className="text-xs text-slate-600">
              Ended in {formatMonthLabel(state.monthIndex)}
            </p>
          </div>
        </div>

        <div
          className={`rounded-xl border p-3 text-sm font-bold ${
            isVictory
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-rose-50 border-rose-200 text-rose-900"
          }`}
        >
          {state.statusMessage}
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-2">
            <div className="text-[10px] font-bold uppercase text-slate-500">
              Breakthrough
            </div>
            <div className="text-lg font-black text-blue-700">
              {state.breakthrough}%
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-2">
            <div className="text-[10px] font-bold uppercase text-slate-500">
              Public Trust
            </div>
            <div className="text-lg font-black text-emerald-700">
              {state.trust}%
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-2">
            <div className="text-[10px] font-bold uppercase text-slate-500">
              Funds
            </div>
            <div className="text-lg font-black text-amber-700">
              ${state.funds.toFixed(1)}B
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-2">
            <div className="text-[10px] font-bold uppercase text-slate-500">
              Data Centers
            </div>
            <div className="text-lg font-black text-slate-900">
              {myDataCenters}
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-2">
            <div className="text-[10px] font-bold uppercase text-slate-500">
              Skills Unlocked
            </div>
            <div className="text-lg font-black text-teal-700">
              {unlockedCount}/20
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-2">
            <div className="text-[10px] font-bold uppercase text-slate-500">
              Mergers Closed
            </div>
            <div className="text-lg font-black text-indigo-700">
              {mergedCount}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={onPlayAgain}
            className="flex-1 text-xs font-bold px-3 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
          >
            Play Again as {myFaction.first}
          </button>
          <button
            type="button"
            onClick={onSwitchLeader}
            className="flex-1 text-xs font-bold px-3 py-2.5 rounded-xl border-2 border-slate-300 hover:border-slate-400 bg-white text-slate-900 cursor-pointer"
          >
            Pick Another Leader
          </button>
        </div>
      </div>
    </div>
  );
}
