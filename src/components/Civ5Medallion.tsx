"use client";

import React, { useId } from "react";
import { FactionConfig } from "@/lib/types";

interface Civ5MedallionProps {
  faction: FactionConfig;
  sizeClass?: string;
  speaking?: boolean;
}

/**
 * Animated 8-Bit Pixel-Art Leader Portrait inside a Gold Civ V Medallion.
 * 16x16 crisp-edge pixel sprite with 2-frame idle bob, periodic eye blink,
 * and retro RPG talking mouth animation when `speaking` is true.
 */
export function Civ5Medallion({
  faction,
  sizeClass = "w-11 h-11",
  speaking = false,
}: Civ5MedallionProps) {
  const uid = useId().replace(/:/g, "");
  const isCurly = faction.id === "anthropic" || faction.id === "meta";
  const isSilverHair = false;
  const hasJacketTrim = faction.id === "xai";

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${sizeClass}`}
    >
      <svg
        viewBox="0 0 24 24"
        shapeRendering="crispEdges"
        className="w-full h-full"
      >
        <defs>
          <linearGradient id={`gold-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="45%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#78350f" />
          </linearGradient>
          <clipPath id={`med-${uid}`}>
            <circle cx="12" cy="12" r="9.6" />
          </clipPath>
        </defs>

        {/* Gold Medallion Frame */}
        <circle
          cx="12"
          cy="12"
          r="11.4"
          fill={`url(#gold-${uid})`}
          stroke="#451a03"
          strokeWidth="0.7"
        />
        <circle
          cx="12"
          cy="12"
          r="10.1"
          fill="none"
          stroke="#fef9c3"
          strokeWidth="0.45"
        />

        {/* 16x16 8-Bit Pixel Sprite (offset +4,+4 inside 24x24) */}
        <g clipPath={`url(#med-${uid})`}>
          {/* Pixelated Background */}
          <rect x="0" y="0" width="24" height="24" fill={faction.bgGrad} />
          <rect x="2" y="2" width="20" height="10" fill={faction.color} opacity="0.55" />
          {/* Subtle 8-bit dither stars */}
          <rect x="4" y="4" width="1" height="1" fill="#fef08a" opacity="0.5" />
          <rect x="19" y="5" width="1" height="1" fill="#fef08a" opacity="0.5" />

          {/* Animated Character Sprite Group */}
          <g className="pixel-bob">
            {/* Shoulders / Outfit */}
            <rect x="5" y="17" width="14" height="6" fill={faction.outfit} />
            <rect x="6" y="16" width="12" height="2" fill={faction.outfit} />
            {/* Collar / Shirt V */}
            <rect
              x="10"
              y="16"
              width="4"
              height="2"
              fill={hasJacketTrim ? "#334155" : "#f8fafc"}
            />
            <rect
              x="11"
              y="18"
              width="2"
              height="2"
              fill={hasJacketTrim ? "#475569" : "#e2e8f0"}
            />
            {/* Gold shoulder pixel trim */}
            <rect x="6" y="16" width="2" height="1" fill="#fde68a" opacity="0.7" />
            <rect x="16" y="16" width="2" height="1" fill="#fde68a" opacity="0.7" />

            {/* Neck */}
            <rect x="10" y="14" width="4" height="2" fill={faction.skin} />

            {/* Head / Face */}
            <rect x="7" y="7" width="10" height="8" fill={faction.skin} />
            <rect x="8" y="6" width="8" height="1" fill={faction.skin} />
            {/* Ears */}
            <rect x="6" y="10" width="1" height="2" fill={faction.skin} />
            <rect x="17" y="10" width="1" height="2" fill={faction.skin} />
            {/* Subtle pixel cheek blush */}
            <rect x="8" y="12" width="1" height="1" fill="#f4a28c" opacity="0.55" />
            <rect x="15" y="12" width="1" height="1" fill="#f4a28c" opacity="0.55" />

            {/* 8-Bit Hair */}
            <rect x="7" y="5" width="10" height="2" fill={faction.hair} />
            <rect x="6" y="6" width="12" height="2" fill={faction.hair} />
            <rect x="6" y="8" width="1" height="2" fill={faction.hair} />
            <rect x="17" y="8" width="1" height="2" fill={faction.hair} />
            {isCurly && (
              <>
                <rect x="8" y="4" width="2" height="1" fill={faction.hair} />
                <rect x="12" y="4" width="3" height="1" fill={faction.hair} />
                <rect x="5" y="7" width="1" height="2" fill={faction.hair} />
                <rect x="18" y="7" width="1" height="2" fill={faction.hair} />
              </>
            )}
            {isSilverHair && (
              <rect x="8" y="5" width="7" height="1" fill="#ffffff" opacity="0.6" />
            )}

            {/* Eyes (open) */}
            <rect x="9" y="10" width="1" height="2" fill="#0f172a" />
            <rect x="14" y="10" width="1" height="2" fill="#0f172a" />
            {/* Eye shine pixels */}
            <rect x="9" y="10" width="1" height="1" fill="#ffffff" opacity="0.5" />
            <rect x="14" y="10" width="1" height="1" fill="#ffffff" opacity="0.5" />

            {/* Periodic 8-Bit Blink Overlay */}
            <g className="pixel-blink">
              <rect x="9" y="10" width="1" height="2" fill={faction.skin} />
              <rect x="14" y="10" width="1" height="2" fill={faction.skin} />
              <rect x="9" y="11" width="1" height="1" fill="#475569" />
              <rect x="14" y="11" width="1" height="1" fill="#475569" />
            </g>

            {/* 8-Bit Glasses */}
            {faction.glasses && (
              <g>
                <rect x="8" y="9" width="3" height="1" fill="#fde68a" />
                <rect x="13" y="9" width="3" height="1" fill="#fde68a" />
                <rect x="11" y="10" width="2" height="1" fill="#fde68a" />
                <rect x="8" y="12" width="3" height="1" fill="#fde68a" />
                <rect x="13" y="12" width="3" height="1" fill="#fde68a" />
                <rect x="7" y="10" width="1" height="2" fill="#fde68a" />
                <rect x="16" y="10" width="1" height="2" fill="#fde68a" />
              </g>
            )}

            {/* Closed Smile Mouth */}
            <rect x="10" y="13" width="4" height="1" fill="#7c2d12" />

            {/* Retro RPG Talking Mouth (when speaking on Video Call) */}
            {speaking && (
              <g className="pixel-talk">
                <rect x="10" y="13" width="4" height="2" fill="#7c2d12" />
                <rect x="11" y="13" width="2" height="1" fill="#fca5a5" />
              </g>
            )}
          </g>
        </g>
      </svg>
    </div>
  );
}
