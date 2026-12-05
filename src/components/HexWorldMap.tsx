"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  canBuildPlayerDataCenter,
  COLS,
  FACTIONS,
  formatMonthLabel,
  FRONTIER_NAMES,
  getAdjacentSetFor,
  HEX_H,
  HEX_OX,
  HEX_OY,
  HEX_R,
  HEX_W,
  LAND_SET,
  ROWS,
  SEA_CABLES,
} from "@/lib/simEngine";
import { BoardFxEvent, FactionId, GameState } from "@/lib/types";

interface HexWorldMapProps {
  state: GameState;
  selectedKey: string;
  onSelectHex: (key: string) => void;
  onBuildHex: (key: string) => void;
  fxEvents: BoardFxEvent[];
  advancingTurn: boolean;
  activeTurnBanner?: {
    factionId: FactionId;
    text: string;
    actionBadge?: string;
    actionIcon?: string;
  } | null;
  focusHexKey?: string | null;
  onNextMonth: () => void;
}

function getRegionTint(key: string): { fill: string; stroke: string } {
  const [c, r] = key.split(",").map(Number);
  if (c <= 8 && r <= 7) return { fill: "#dbeafe", stroke: "#60a5fa" }; // U.S. / North America
  if (c >= 12 && c <= 16 && r >= 2 && r <= 5)
    return { fill: "#dcfce7", stroke: "#4ade80" }; // Europe
  if (c >= 20 && c <= 25 && r >= 4 && r <= 7)
    return { fill: "#ffedd5", stroke: "#fb923c" }; // China
  if (c >= 20 && c <= 26 && r >= 8 && r <= 11)
    return { fill: "#ccfbf1", stroke: "#2dd4bf" }; // Southeast Asia
  if (r >= 8 && c <= 10) return { fill: "#fef3c7", stroke: "#f59e0b" }; // South America
  if (r >= 6 && c >= 12 && c <= 18)
    return { fill: "#fde68a", stroke: "#d97706" }; // Africa & Middle East
  if (r >= 11 && c >= 22) return { fill: "#f3e8ff", stroke: "#c084fc" }; // Oceania
  return { fill: "#f5eedc", stroke: "#c7b999" }; // Northern Eurasia
}

function hexPts(cx: number, cy: number, r: number): string {
  return Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 180) * (60 * i - 30);
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
}

export function HexWorldMap({
  state,
  selectedKey,
  onSelectHex,
  onBuildHex,
  fxEvents,
  advancingTurn,
  activeTurnBanner,
  focusHexKey,
  onNextMonth,
}: HexWorldMapProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const dragRef = useRef<{
    dragging: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  }>({
    dragging: false,
    moved: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
  });

  const adjSet = useMemo(
    () => getAdjacentSetFor(state, state.mySeat),
    [state]
  );

  // Smoothly auto-zoom & pan onto the hex a rival is building on during their turn
  useEffect(() => {
    if (!focusHexKey) {
      setZoom(1);
      setPan({ x: 0, y: 0 });
      return;
    }
    const [c, r] = focusHexKey.split(",").map(Number);
    if (Number.isNaN(c) || Number.isNaN(r)) return;
    const cx = HEX_OX + c * HEX_W + (r % 2 === 1 ? HEX_W / 2 : 0);
    const cy = HEX_OY + r * (HEX_H * 0.75);
    const targetZoom = 1.65;
    setZoom(targetZoom);
    setPan({
      x: 580 - cx * targetZoom,
      y: 280 - cy * targetZoom,
    });
  }, [focusHexKey]);

  const { tiles, centers } = useMemo(() => {
    const list: Array<{
      key: string;
      cx: number;
      cy: number;
      points: string;
      isLand: boolean;
    }> = [];
    const map: Record<string, { cx: number; cy: number }> = {};

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const key = `${c},${r}`;
        const cx = HEX_OX + c * HEX_W + (r % 2 === 1 ? HEX_W / 2 : 0);
        const cy = HEX_OY + r * (HEX_H * 0.75);
        map[key] = { cx, cy };
        list.push({
          key,
          cx,
          cy,
          points: hexPts(cx, cy, HEX_R - 1.1),
          isLand: LAND_SET.has(key),
        });
      }
    }
    return { tiles: list, centers: map };
  }, []);

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    setZoom((z) =>
      Math.max(
        0.85,
        Math.min(2.8, Number((z * (e.deltaY < 0 ? 1.15 : 0.87)).toFixed(3)))
      )
    );
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest("button")) return;
    dragRef.current = {
      dragging: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      originX: pan.x,
      originY: pan.y,
    };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dragRef.current.dragging) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragRef.current.moved = true;
    }
    setPan({
      x: dragRef.current.originX + dx,
      y: dragRef.current.originY + dy,
    });
  };

  const stopDragging = () => {
    dragRef.current.dragging = false;
  };

  const handleHexClick = (key: string) => {
    if (dragRef.current.moved) return;
    onSelectHex(key);
    const check = canBuildPlayerDataCenter(state, key);
    if (check.allowed) {
      onBuildHex(key);
    }
  };

  const isGameOver = state.status !== "playing";

  // Hover tooltip info (only when hovering a land tile or occupied hub)
  const hoverInfo = useMemo(() => {
    if (!hoveredKey) return null;
    const hub = state.hubs[hoveredKey];
    const isLand = LAND_SET.has(hoveredKey);
    if (!hub && !isLand) return null;
    const check = canBuildPlayerDataCenter(state, hoveredKey);
    const title = hub
      ? hub.name
      : FRONTIER_NAMES[hoveredKey] || check.spec.region;
    return {
      key: hoveredKey,
      hub,
      check,
      title,
    };
  }, [hoveredKey, state]);

  return (
    <div className="flex-[54] min-h-0 civ-panel rounded-2xl overflow-hidden flex flex-col">
      {/* Map Header Ribbon */}
      <div className="px-3 py-1 bg-amber-900/10 border-b border-amber-700/30 flex items-center justify-between gap-2 text-[11px] shrink-0">
        <div className="flex items-center gap-2 font-bold text-slate-800 truncate">
          <span className="text-emerald-800">
            ✦ Hover to Inspect • Click Green `+ Build` to Build Directly
          </span>
          <span className="text-amber-700/50">|</span>
          <span>China $3B</span>
          <span className="text-amber-700/50">|</span>
          <span>America $7B</span>
          <span className="text-amber-700/50">|</span>
          <span className="text-teal-800">Southeast Asia $5B</span>
        </div>
        <span className="font-extrabold text-amber-900 truncate shrink-0">
          {state.liveActivity}
        </span>
      </div>

      {/* Ocean & Parchment Map Canvas */}
      <div
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={stopDragging}
        onMouseLeave={() => {
          stopDragging();
          setHoveredKey(null);
        }}
        style={{
          background:
            "radial-gradient(circle at 50% 45%, #a8cde8 0%, #84b4d8 65%, #6e9fc7 100%)",
        }}
        className="flex-1 min-h-0 flex items-center justify-center overflow-hidden cursor-grab active:cursor-grabbing relative"
      >
        {/* RISK-STYLE TURN-BY-TURN RIVAL ACTION CARD */}
        {activeTurnBanner && (
          <div className="pointer-events-none absolute top-2.5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-slate-950/95 border-2 border-amber-400 shadow-2xl text-white max-w-[92%]">
            <span className="text-lg shrink-0">
              {activeTurnBanner.actionIcon || "⚡"}
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0 ring-2 ring-white/70"
                  style={{
                    backgroundColor: FACTIONS[activeTurnBanner.factionId].color,
                  }}
                />
                <span className="text-[11px] font-black uppercase tracking-wider text-amber-300">
                  {FACTIONS[activeTurnBanner.factionId].leader} •{" "}
                  {activeTurnBanner.actionBadge || "Rival Move"}
                </span>
              </div>
              <div className="text-xs font-bold text-white truncate">
                {activeTurnBanner.text}
              </div>
            </div>
          </div>
        )}
        <svg
          viewBox="0 0 1160 560"
          preserveAspectRatio="xMidYMid meet"
          className="w-full h-full block select-none"
        >
          <g
            transform={`translate(${pan.x},${pan.y}) scale(${zoom})`}
            style={{ transition: "transform 450ms cubic-bezier(0.22, 1, 0.36, 1)" }}
          >
            {/* HEXES (COLOR-CODED BY REGION) */}
            <g>
              {tiles.map((t) => {
                const hub = state.hubs[t.key];
                const isSel = t.key === selectedKey || t.key === hoveredKey;
                const isAdj = adjSet.has(t.key);
                const tint = t.isLand ? getRegionTint(t.key) : null;
                const fill = hub
                  ? hub.soft
                  : isAdj
                    ? "#a7f3d0"
                    : tint
                      ? tint.fill
                      : "rgba(255,255,255,0.10)";
                const stroke = isSel
                  ? "#d97706"
                  : hub
                    ? hub.color
                    : isAdj
                      ? "#059669"
                      : tint
                        ? tint.stroke
                        : "rgba(255,255,255,0.20)";
                const strokeWidth = isSel
                  ? 3.4
                  : hub
                    ? 2.4
                    : isAdj
                      ? 2.3
                      : 1.0;

                return (
                  <polygon
                    key={t.key}
                    points={t.points}
                    className={
                      isAdj && !isSel ? "hex-tile adj-hex" : "hex-tile"
                    }
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={strokeWidth}
                    opacity={t.isLand || hub ? 1 : 0.65}
                    onMouseEnter={() => setHoveredKey(t.key)}
                    onClick={() => handleHexClick(t.key)}
                  />
                );
              })}
            </g>

            {/* UNDERSEA FIBER CABLES (CONTINENT SEA-JUMPS) */}
            <g pointerEvents="none">
              {SEA_CABLES.map(([a, b], idx) => {
                const p1 = centers[a];
                const p2 = centers[b];
                if (!p1 || !p2) return null;
                // Pacific wrap: draw short stubs on both edges instead of crossing the whole map
                if (Math.abs(p1.cx - p2.cx) > 700) {
                  return (
                    <g key={`cable-${idx}`} opacity={0.8}>
                      <line
                        x1={p1.cx}
                        y1={p1.cy}
                        x2={12}
                        y2={p1.cy}
                        stroke="#0284c7"
                        strokeWidth={2}
                        strokeDasharray="5 4"
                      />
                      <line
                        x1={p2.cx}
                        y1={p2.cy}
                        x2={1148}
                        y2={p2.cy}
                        stroke="#0284c7"
                        strokeWidth={2}
                        strokeDasharray="5 4"
                      />
                    </g>
                  );
                }
                return (
                  <line
                    key={`cable-${idx}`}
                    x1={p1.cx}
                    y1={p1.cy}
                    x2={p2.cx}
                    y2={p2.cy}
                    stroke="#0284c7"
                    strokeWidth={2}
                    strokeDasharray="5 4"
                    opacity={0.75}
                  />
                );
              })}
            </g>

            {/* CONTINENT & REGION WATERMARK LABELS */}
            <g pointerEvents="none" opacity={0.85}>
              {[
                { label: "U.S. / AMERICA", x: 185, y: 120, color: "#1e40af" },
                { label: "EUROPE", x: 575, y: 112, color: "#166534" },
                { label: "CHINA", x: 920, y: 165, color: "#9a3412" },
                { label: "SOUTHEAST ASIA", x: 945, y: 345, color: "#0f766e" },
                { label: "SOUTH AMERICA", x: 315, y: 415, color: "#92400e" },
                { label: "AFRICA", x: 615, y: 340, color: "#92400e" },
                { label: "OCEANIA", x: 1015, y: 465, color: "#6b21a8" },
              ].map((reg) => (
                <text
                  key={reg.label}
                  x={reg.x}
                  y={reg.y}
                  textAnchor="middle"
                  fontSize={12}
                  fontWeight={900}
                  letterSpacing={1.4}
                  fill={reg.color}
                  stroke="#ffffff"
                  strokeWidth={2.5}
                  paintOrder="stroke"
                >
                  {reg.label}
                </text>
              ))}
            </g>

            {/* MERGER BEAMS */}
            <g>
              {state.mergerBeams.map(([a, b, color], idx) => {
                const p1 = centers[a];
                const p2 = centers[b];
                if (!p1 || !p2) return null;
                return (
                  <line
                    key={`${a}-${b}-${idx}`}
                    x1={p1.cx}
                    y1={p1.cy}
                    x2={p2.cx}
                    y2={p2.cy}
                    stroke={color}
                    strokeWidth={3.5}
                    strokeDasharray="6 3"
                  />
                );
              })}
            </g>

            {/* LABELS & MINI DATA CENTER ICONS (WITH CONSTRUCTION ANIMATION) */}
            <g pointerEvents="none">
              {tiles.map((t) => {
                const hub = state.hubs[t.key];
                const isAdj = adjSet.has(t.key);
                if (!hub && !isAdj) return null;
                const isBuilding = Boolean(
                  hub?.buildingMonthsLeft && hub.buildingMonthsLeft > 0
                );
                const totalM = hub?.buildTotalMonths || 1;
                const donePct = isBuilding
                  ? Math.max(
                      12,
                      Math.round(
                        ((totalM - (hub?.buildingMonthsLeft || 0)) / totalM) *
                          100
                      )
                    )
                  : 100;
                return (
                  <g key={`lbl-${t.key}`}>
                    {hub && isBuilding ? (
                      <>
                        <circle
                          cx={t.cx}
                          cy={t.cy}
                          r={14}
                          fill="none"
                          stroke={hub.color}
                          strokeWidth={2}
                          strokeDasharray="4 3"
                          className="animate-pulse"
                        />
                        <rect
                          x={t.cx - 12}
                          y={t.cy - 13}
                          width={24}
                          height={4.5}
                          rx={2}
                          fill="#1e293b"
                          opacity={0.85}
                        />
                        <rect
                          x={t.cx - 12}
                          y={t.cy - 13}
                          width={Math.max(3, (24 * donePct) / 100)}
                          height={4.5}
                          rx={2}
                          fill="#fbbf24"
                        />
                      </>
                    ) : hub ? (
                      <rect
                        x={t.cx - 5}
                        y={t.cy - 12}
                        width={10}
                        height={7}
                        rx={1.5}
                        fill={hub.color}
                        opacity={0.9}
                      />
                    ) : null}
                    <text
                      x={t.cx}
                      y={hub ? t.cy + 6 : t.cy + 3.5}
                      textAnchor="middle"
                      fontSize={isBuilding ? 8.2 : 9}
                      fontWeight={800}
                      fill={hub ? hub.color : "#047857"}
                    >
                      {hub
                        ? isBuilding
                          ? `🏗️ ${hub.buildingMonthsLeft}m`
                          : hub.tag
                        : "+ Build"}
                    </text>
                  </g>
                );
              })}
            </g>

            {/* ANIMATED RIVAL CLICK CURSOR & RIPPLE WHEN AUTO-ZOOMED */}
            {focusHexKey && centers[focusHexKey] && (
              <g pointerEvents="none">
                <circle
                  cx={centers[focusHexKey].cx}
                  cy={centers[focusHexKey].cy}
                  r={22}
                  fill="none"
                  stroke="#fbbf24"
                  strokeWidth={3}
                  className="animate-ping"
                />
                <text
                  x={centers[focusHexKey].cx + 8}
                  y={centers[focusHexKey].cy + 14}
                  fontSize={22}
                  className="animate-bounce"
                >
                  👆
                </text>
              </g>
            )}

            {/* LIVE BUILD FX RINGS & BANNERS */}
            <g pointerEvents="none">
              {fxEvents.map((ev) => {
                const pt = centers[ev.hexKey];
                if (!pt) return null;
                const bx = Math.max(70, Math.min(930, pt.cx - 105));
                const by = Math.max(16, pt.cy - 34);
                return (
                  <g key={ev.id}>
                    <circle
                      cx={pt.cx}
                      cy={pt.cy}
                      r={10}
                      fill="none"
                      stroke={ev.color}
                      className="rival-build-ring"
                    />
                    <rect
                      x={bx}
                      y={by}
                      width={210}
                      height={20}
                      rx={5}
                      fill="#1b2838"
                      stroke="#d4a64a"
                      strokeWidth={1.2}
                      opacity={0.95}
                    />
                    <text
                      x={bx + 105}
                      y={by + 14}
                      textAnchor="middle"
                      fontSize={10}
                      fontWeight={700}
                      fill="#fef3c7"
                    >
                      {ev.label}
                    </text>
                  </g>
                );
              })}
            </g>
          </g>
        </svg>

        {/* FLOATING HOVER BUILD TOOLTIP (TOP-LEFT OF MAP) */}
        {hoverInfo && (
          <div className="absolute top-2 left-2.5 pointer-events-none z-20 max-w-[290px] bg-[#fffdf7]/95 border-2 border-amber-600 rounded-xl px-2.5 py-1.5 shadow-lg text-left">
            <div className="flex items-center justify-between gap-2">
              <span className="civ-serif text-xs font-black text-slate-900 truncate">
                {hoverInfo.title}
              </span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded font-black shrink-0 ${
                  hoverInfo.check.allowed
                    ? "bg-emerald-600 text-white"
                    : hoverInfo.hub
                      ? "bg-amber-100 text-amber-900"
                      : "bg-slate-200 text-slate-700"
                }`}
              >
                {hoverInfo.check.allowed
                  ? `Click to Build (-$${hoverInfo.check.spec.cost}B)`
                  : hoverInfo.hub
                    ? hoverInfo.hub.owner === state.mySeat
                      ? "Yours (+$0.3B/mo)"
                      : "Occupied"
                    : state.turnActionUsed
                      ? "Hit Next Month"
                      : hoverInfo.check.reason.includes("Funds")
                        ? `Need $${hoverInfo.check.spec.cost}B`
                        : "Not Adjacent"}
              </span>
            </div>
            <p className="text-[10.5px] font-semibold text-slate-700 mt-0.5 leading-snug">
              {hoverInfo.check.spec.note} • +$0.3B/mo cloud revenue
            </p>
          </div>
        )}

        {/* Decorative Compass Rose / Date Badge (Bottom-Left) */}
        <div className="absolute bottom-2 left-2.5 pointer-events-none select-none flex items-center gap-1.5 bg-[#1b2838]/80 text-amber-200 border border-amber-500/50 rounded-full px-2.5 py-0.5 text-[10px] font-bold">
          <span>🧭</span>
          <span>{formatMonthLabel(state.monthIndex)}</span>
        </div>

        {/* Zoom Controls (Top-Right) */}
        <div className="absolute top-2 right-2 flex items-center gap-1 bg-[#fffdf7]/95 border border-amber-700/50 rounded-lg p-0.5 shadow-sm text-xs font-bold text-slate-900">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.8, z * 1.25))}
            className="w-6 h-5 rounded hover:bg-amber-100 cursor-pointer"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.85, z * 0.8))}
            className="w-6 h-5 rounded hover:bg-amber-100 cursor-pointer"
          >
            −
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              setPan({ x: 0, y: 0 });
            }}
            className="px-1.5 h-5 rounded hover:bg-amber-100 cursor-pointer text-[10px]"
          >
            Reset
          </button>
        </div>

        {/* ICONIC CIV V BOTTOM-RIGHT "NEXT MONTH" TURN ORB */}
        <button
          type="button"
          disabled={isGameOver || advancingTurn}
          onClick={onNextMonth}
          className={`absolute bottom-2.5 right-2.5 px-4 py-2 rounded-full border-2 border-amber-300 border-b-4 font-black text-xs tracking-wide cursor-pointer shadow-lg transition disabled:opacity-50 ${
            state.turnActionUsed
              ? "bg-gradient-to-b from-amber-400 to-amber-600 text-slate-950 turn-orb-pulse hover:from-amber-300 hover:to-amber-500"
              : "bg-gradient-to-b from-emerald-500 to-emerald-700 text-white hover:from-emerald-400 hover:to-emerald-600"
          }`}
        >
          {advancingTurn
            ? "⏳ Rivals Taking Turn..."
            : state.turnActionUsed
              ? "✦ NEXT MONTH →"
              : "END TURN →"}
        </button>
      </div>
    </div>
  );
}
