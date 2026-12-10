"use client";

import { OrnamentShape } from "@/components/ornament-shape";
import { SLOTS, type Ornament } from "@/lib/ornaments";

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

      {/* trunk */}
      <rect x={182} y={455} width={36} height={50} rx={4} fill="#d8b48f" />
      {/* three tiers */}
      <polygon points="200,30 290,190 110,190" fill="url(#leaf)" />
      <polygon points="200,110 330,330 70,330" fill="url(#leaf)" />
      <polygon points="200,220 375,465 25,465" fill="url(#leaf)" />
      {/* garland */}
      <path d="M135,170 Q200,200 270,165 M100,300 Q200,345 305,295 M60,430 Q200,480 345,425"
        stroke="#f4a6c1" strokeWidth={2.5} fill="none" strokeDasharray="2 5" opacity={0.7} />
      {/* top star */}
      <polygon
        points="200,4 207,22 226,22 211,33 217,51 200,40 183,51 189,33 174,22 193,22"
        fill="#ffd166"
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
                  <circle r={16} cy={20} fill="transparent" />
                  <OrnamentShape style={o.style} color={o.color} weight={o.weight} />
                </g>
              </g>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
