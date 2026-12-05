"use client";

import React from "react";
import {
  canAffordSkill,
  formatSkillCostBadge,
  isSkillPrereqMet,
} from "@/lib/simEngine";
import { GameState, SkillDomain, SkillNode } from "@/lib/types";

interface SkillTreePanelProps {
  state: GameState;
  disabled: boolean;
  onUnlockSkill: (skillId: string) => void;
}

const NW = 200;
const NH = 46;
const X_GAP = 236;
const Y_GAP = 54;
const PAD_X = 12;
const PAD_Y = 8;

const DOMAIN_ACCENT: Record<SkillDomain, string> = {
  finance: "#b45309",
  coding: "#2563eb",
  robotics: "#7c3aed",
  biotech: "#059669",
  mathematics: "#0891b2",
  empathy: "#db2777",
};

function posOf(s: SkillNode) {
  return { x: PAD_X + s.col * X_GAP, y: PAD_Y + s.row * Y_GAP };
}

export function SkillTreePanel({
  state,
  disabled,
  onUnlockSkill,
}: SkillTreePanelProps) {
  const { skills } = state;

  return (
    <div className="flex-[46] min-h-0 civ-panel rounded-2xl p-2 flex flex-col overflow-hidden">
      <div className="flex items-center justify-between pb-1 border-b border-amber-700/25 shrink-0 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="civ-serif text-xs font-black uppercase tracking-wide text-slate-900 shrink-0">
            🌳 TECH TREE (7 ERAS • 30 SKILLS →)
          </span>
          <span className="text-[11px] text-amber-950/75 truncate font-semibold">
            Robotics &amp; Force Sensors • Biotech &amp; Cancer Cure • Silicon • Alignment (Scroll ↔ ↕)
          </span>
        </div>
        <span className="text-[11px] font-extrabold text-teal-800 shrink-0 tabular-nums">
          Research: {state.research}
        </span>
      </div>

      <div className="flex-1 min-h-0 bg-[#fbf6ea] rounded-xl border border-amber-700/25 overflow-auto mt-1">
        <svg viewBox="0 0 1660 338" className="w-[1660px] h-[338px] block">
          {/* DEPENDENCY BEZIER CURVES */}
          {skills.flatMap((child) => {
            const cp = posOf(child);
            return child.reqs.map((reqId) => {
              const parent = skills.find((p) => p.id === reqId);
              if (!parent) return null;
              const pp = posOf(parent);
              const x1 = pp.x + NW;
              const y1 = pp.y + NH / 2;
              const x2 = cp.x;
              const y2 = cp.y + NH / 2;
              const mx = (x1 + x2) / 2;
              return (
                <path
                  key={`${parent.id}->${child.id}`}
                  d={`M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`}
                  fill="none"
                  stroke={
                    child.unlocked
                      ? "#059669"
                      : parent.unlocked
                        ? "#d97706"
                        : "#cbbba0"
                  }
                  strokeWidth={parent.unlocked ? 2.5 : 1.5}
                  strokeDasharray={parent.unlocked ? undefined : "4 3"}
                />
              );
            });
          })}

          {/* 20 SKILL NODES */}
          {skills.map((s) => {
            const { x, y } = posOf(s);
            const prereqOk = isSkillPrereqMet(skills, s);
            const affordable = canAffordSkill(state, s);
            const canUnlock =
              !s.unlocked && prereqOk && affordable && !disabled;

            const fill = s.unlocked ? "#dcfce7" : "#fffdf7";
            const stroke = s.unlocked
              ? "#059669"
              : canUnlock
                ? "#d97706"
                : prereqOk
                  ? "#a89272"
                  : "#d6c8b0";
            const sw = s.unlocked || canUnlock ? 2.4 : 1.2;
            const badgeBg = s.unlocked
              ? "#059669"
              : canUnlock
                ? "#d97706"
                : "#e7decb";
            const badgeFg = s.unlocked || canUnlock ? "#ffffff" : "#574835";
            const badgeTxt = formatSkillCostBadge(s);

            return (
              <g
                key={s.id}
                style={{ cursor: canUnlock ? "pointer" : "default" }}
                onClick={() => {
                  if (canUnlock) onUnlockSkill(s.id);
                }}
              >
                <rect
                  x={x}
                  y={y}
                  width={NW}
                  height={NH}
                  rx={8}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={sw}
                  opacity={prereqOk || s.unlocked ? 1 : 0.6}
                />
                <rect
                  x={x + 1}
                  y={y + 4}
                  width={4}
                  height={NH - 8}
                  rx={2}
                  fill={DOMAIN_ACCENT[s.domain]}
                  opacity={prereqOk || s.unlocked ? 0.95 : 0.45}
                />
                <text
                  x={x + 10}
                  y={y + 18}
                  fontSize={9.8}
                  fontWeight={800}
                  fill="#0f172a"
                >
                  {s.name}
                </text>
                <text
                  x={x + 10}
                  y={y + 34}
                  fontSize={8.8}
                  fontWeight={600}
                  fill="#574835"
                >
                  {s.sub}
                </text>
                <rect
                  x={x + NW - 48}
                  y={y + 5}
                  width={42}
                  height={15}
                  rx={4}
                  fill={badgeBg}
                />
                <text
                  x={x + NW - 27}
                  y={y + 15.5}
                  textAnchor="middle"
                  fontSize={8.5}
                  fontWeight={800}
                  fill={badgeFg}
                >
                  {badgeTxt}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
