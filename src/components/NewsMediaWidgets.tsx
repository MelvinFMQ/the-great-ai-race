"use client";

import React from "react";

interface NewsAnchorSpriteProps {
  speaking: boolean;
}

/**
 * Animated 8-Bit TV News Anchor Sprite with headset, blinking eyes,
 * and retro talking mouth animation while reading breaking headlines.
 */
export function NewsAnchorSprite({ speaking }: NewsAnchorSpriteProps) {
  return (
    <div
      className={`w-10 h-10 rounded-full border-2 overflow-hidden shrink-0 transition-transform ${
        speaking
          ? "border-rose-500 ring-2 ring-rose-300 scale-105"
          : "border-amber-500"
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        shapeRendering="crispEdges"
        className="w-full h-full"
      >
        {/* Studio Blue Backdrop */}
        <rect x="0" y="0" width="24" height="24" fill="#1e3a5f" />
        <rect x="0" y="18" width="24" height="6" fill="#0f172a" />
        {/* On-Air Red Dot */}
        <rect
          x="19"
          y="3"
          width="2"
          height="2"
          fill={speaking ? "#ef4444" : "#64748b"}
        />

        <g className="pixel-bob">
          {/* Suit & Red Tie */}
          <rect x="5" y="16" width="14" height="7" fill="#1e293b" />
          <rect x="10" y="16" width="4" height="4" fill="#f8fafc" />
          <rect x="11" y="17" width="2" height="5" fill="#dc2626" />

          {/* Neck & Head */}
          <rect x="10" y="14" width="4" height="2" fill="#f3cfb6" />
          <rect x="7" y="7" width="10" height="8" fill="#f3cfb6" />
          <rect x="8" y="6" width="8" height="1" fill="#f3cfb6" />

          {/* Anchor Hair */}
          <rect x="7" y="5" width="10" height="2" fill="#334155" />
          <rect x="6" y="6" width="12" height="2" fill="#334155" />
          <rect x="6" y="8" width="1" height="3" fill="#334155" />
          <rect x="17" y="8" width="1" height="3" fill="#334155" />

          {/* Broadcast Headset Mic */}
          <rect x="6" y="10" width="1" height="3" fill="#94a3b8" />
          <rect x="7" y="13" width="3" height="1" fill="#94a3b8" />

          {/* Eyes + Blink */}
          <rect x="9" y="10" width="1" height="2" fill="#0f172a" />
          <rect x="14" y="10" width="1" height="2" fill="#0f172a" />
          <g className="pixel-blink">
            <rect x="9" y="10" width="1" height="2" fill="#f3cfb6" />
            <rect x="14" y="10" width="1" height="2" fill="#f3cfb6" />
            <rect x="9" y="11" width="1" height="1" fill="#475569" />
            <rect x="14" y="11" width="1" height="1" fill="#475569" />
          </g>

          {/* Mouth (animated when speaking) */}
          <rect x="10" y="13" width="4" height="1" fill="#7c2d12" />
          {speaking && (
            <g className="pixel-talk">
              <rect x="10" y="13" width="4" height="2" fill="#7c2d12" />
              <rect x="11" y="13" width="2" height="1" fill="#fca5a5" />
            </g>
          )}
        </g>
      </svg>
    </div>
  );
}

interface EditorialCartoonFallbackProps {
  headline: string;
}

/**
 * Playful newspaper editorial illustration shown whenever Gemini Image Generation
 * isn't configured yet, reacting to the current front-page headline theme.
 */
export function EditorialCartoonFallback({
  headline,
}: EditorialCartoonFallbackProps) {
  const h = headline.toUpperCase();
  const isScandal = h.includes("SCANDAL") || h.includes("LEAK");
  const isMerger = h.includes("MERGER") || h.includes("JOIN");
  const isFunding = h.includes("ROUND") || h.includes("$") || h.includes("INVESTOR");
  const isMastered = h.includes("MASTERED") || h.includes("SUPERINTELLIGENCE");

  return (
    <svg
      viewBox="0 0 280 90"
      className="w-full h-full block"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Warm Newsprint Sky */}
      <rect width="280" height="90" fill="#f5efe2" />
      <rect y="68" width="280" height="22" fill="#e5dac3" />
      <line x1="0" y1="68" x2="280" y2="68" stroke="#44403c" strokeWidth="1.5" />

      {isScandal ? (
        <g>
          {/* Press microphones & dramatic lightning */}
          <polygon points="135,8 148,8 140,26 150,26 132,48 138,30 128,30" fill="#dc2626" />
          <rect x="52" y="34" width="38" height="34" rx="4" fill="#ffffff" stroke="#1c1917" strokeWidth="2" />
          <line x1="60" y1="44" x2="82" y2="44" stroke="#78716c" strokeWidth="2" />
          <line x1="60" y1="52" x2="78" y2="52" stroke="#78716c" strokeWidth="2" />
          <circle cx="205" cy="48" r="14" fill="#fef3c7" stroke="#1c1917" strokeWidth="2" />
          <text x="205" y="53" textAnchor="middle" fontSize="14" fontWeight="900" fill="#dc2626">!</text>
        </g>
      ) : isMerger ? (
        <g>
          {/* Two towers connected by a golden bridge */}
          <rect x="46" y="22" width="34" height="46" fill="#0d9488" stroke="#1c1917" strokeWidth="2" />
          <rect x="200" y="22" width="34" height="46" fill="#2563eb" stroke="#1c1917" strokeWidth="2" />
          <path d="M80,36 Q140,12 200,36" fill="none" stroke="#d97706" strokeWidth="4" strokeDasharray="6 3" />
          <circle cx="140" cy="24" r="10" fill="#fbbf24" stroke="#1c1917" strokeWidth="1.8" />
          <text x="140" y="28" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1c1917">+</text>
        </g>
      ) : isFunding ? (
        <g>
          {/* Rising chart + money bags */}
          <polyline
            points="32,62 85,48 135,52 190,26 245,14"
            fill="none"
            stroke="#059669"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <circle cx="245" cy="14" r="5" fill="#059669" />
          <circle cx="140" cy="46" r="15" fill="#fde68a" stroke="#78350f" strokeWidth="2" />
          <text x="140" y="52" textAnchor="middle" fontSize="16" fontWeight="900" fill="#78350f">$</text>
        </g>
      ) : isMastered ? (
        <g>
          {/* Glowing lightbulb / neural spark */}
          <circle cx="140" cy="36" r="18" fill="#fef08a" stroke="#d97706" strokeWidth="2" />
          <rect x="133" y="54" width="14" height="10" rx="2" fill="#64748b" stroke="#1c1917" strokeWidth="1.5" />
          <line x1="140" y1="8" x2="140" y2="14" stroke="#d97706" strokeWidth="2.5" />
          <line x1="108" y1="36" x2="116" y2="36" stroke="#d97706" strokeWidth="2.5" />
          <line x1="164" y1="36" x2="172" y2="36" stroke="#d97706" strokeWidth="2.5" />
        </g>
      ) : (
        <g>
          {/* Playful Silicon Valley Data Center skyline */}
          <rect x="34" y="28" width="32" height="40" fill="#dbeafe" stroke="#1e3a8a" strokeWidth="2" />
          <rect x="40" y="35" width="20" height="4" fill="#2563eb" />
          <rect x="40" y="43" width="20" height="4" fill="#2563eb" />
          <rect x="40" y="51" width="20" height="4" fill="#2563eb" />

          <rect x="112" y="16" width="56" height="52" fill="#ccfbf1" stroke="#115e59" strokeWidth="2" />
          <rect x="122" y="25" width="36" height="5" fill="#0d9488" />
          <rect x="122" y="35" width="36" height="5" fill="#0d9488" />
          <rect x="122" y="45" width="36" height="5" fill="#0d9488" />
          <circle cx="140" cy="12" r="4" fill="#f59e0b" />

          <rect x="212" y="32" width="34" height="36" fill="#fef3c7" stroke="#92400e" strokeWidth="2" />
          <rect x="218" y="40" width="22" height="4" fill="#d97706" />
          <rect x="218" y="49" width="22" height="4" fill="#d97706" />
        </g>
      )}
    </svg>
  );
}
