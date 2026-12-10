"use client";

import { OrnamentShape } from "@/components/ornament-shape";
import { SLOTS, type Ornament } from "@/lib/ornaments";

const TIERS = [6, 5, 4, 3, 2, 1, 0].map((k) => ({
  top: 22 + k * 58,
  bottom: 22 + k * 58 + 95,
  w: 52 + k * 21,
}));

export function WishTree({
  ornaments,
  dropped = new Set<string>(),
  nudges = {},
  glowing = false,
  onSelect,
}: {
  ornaments: Ornament[];
  dropped?: Set<string>;
  nudges?: Record<string, number>;
  glowing?: boolean;
  onSelect?: (o: Ornament) => void;
}) {
  return (
    <svg viewBox="0 0 400 520" className="w-full max-w-[520px] h-auto drop-shadow-xl select-none">
      <defs>
        <linearGradient id="leaf" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a8e6cf" />
          <stop offset="1" stopColor="#6cc4a0" />
        </linearGradient>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* soft ground shadow */}
      <ellipse cx={200} cy={508} rx={120} ry={10} fill="#5b3d2a" opacity={0.12} />
      {/* trunk */}
      <path d="M186,440 L214,440 L218,505 L182,505 Z" fill="#6b4a2f" />
      <path d="M200,440 L214,440 L218,505 L200,505 Z" fill="#000" opacity={0.15} />
      {/* faceted layered tiers (bottom first so upper tiers overlap) */}
      {TIERS.map(({ top, bottom, w }, i) => {
        const L = `200,${top} 200,${bottom + 8} ${200 - w * 0.45},${bottom - 10} ${200 - w},${bottom}`;
        const R = `200,${top} 200,${bottom + 8} ${200 + w * 0.45},${bottom - 10} ${200 + w},${bottom}`;
        return (
          <g key={i}>
            <polygon points={L} fill="#2f5a40" transform="translate(0,9)" />
            <polygon points={R} fill="#24482f" transform="translate(0,9)" />
            <polygon points={L} fill="#5b9470" />
            <polygon points={R} fill="#3f7556" />
          </g>
        );
      })}
      {/* top star */}
      <polygon
        points="200,0 207,17 225,18 211,29 216,47 200,37 184,47 189,29 175,18 193,17"
        fill="#e9b949"
        className="star-twinkle"
        filter="url(#glow)"
      />

      {ornaments.map((o, idx) => {
        const p = SLOTS[o.slot];
        if (!p) return null;
        const nudge = nudges[o.id] ?? 0;
        return (
          <g key={o.id} transform={`translate(${p.x}, ${p.y})`}>
            <g className="ornament-sway" style={{ animationDelay: `${(idx % 7) * -0.6}s`, animationDuration: `${3 + o.weight}s` }}>
              <g
                key={`${o.id}-${nudge}`}
                className={dropped.has(o.id) ? "ornament-drop" : nudge ? "ornament-nudge" : ""}
              >
                <g
                  onClick={() => onSelect?.(o)}
                  className={onSelect ? "cursor-pointer" : ""}
                  filter={glowing ? "url(#glow)" : undefined}
                >
                  <circle r={20} cy={26} fill="transparent" />
                  <OrnamentShape style={o.style} color={o.color} weight={o.weight} scale={1.3} />
                </g>
              </g>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
