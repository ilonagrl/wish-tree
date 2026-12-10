import type { OrnamentStyle } from "@/lib/ornaments";

const GOLD = "#d9a441";
const GOLD_DARK = "#b9822a";
const CREAM = "#fdf3e7";

// Faceted vintage glass ornaments. Hang point at (0,0); body hangs below.
export function OrnamentShape({
  style,
  color,
  weight = 1,
  scale = 1,
}: {
  style: OrnamentStyle;
  color: string;
  weight?: number;
  scale?: number;
}) {
  const len = 4 + weight * 6; // heavier wishes hang lower
  return (
    <g transform={`scale(${scale})`}>
      <line x1={0} y1={0} x2={0} y2={len} stroke={GOLD_DARK} strokeWidth={0.8} />
      <g transform={`translate(0, ${len})`}>
        <circle cx={0} cy={0} r={2.2} fill="none" stroke={GOLD} strokeWidth={1.2} />
        <path d="M-4,2 L4,2 L5,6 L-5,6 Z" fill={GOLD} />
        <path d="M0,2 L4,2 L5,6 L0,6 Z" fill={GOLD_DARK} />
        <g transform="translate(0, 6)">{body(style, color)}</g>
      </g>
    </g>
  );
}

// right-half shade gives the faceted look
const shade = { fill: "#000", opacity: 0.14 };

function body(style: OrnamentStyle, c: string) {
  switch (style) {
    case "ball":
      return (
        <g>
          <path d="M0,0 L9,3 L13,11 L13,17 L9,25 L0,28 L-9,25 L-13,17 L-13,11 L-9,3 Z" fill={c} />
          <path d="M-13,10 L13,10 L13,18 L-13,18 Z" fill={CREAM} opacity={0.9} />
          <path d="M0,10 L13,10 L13,18 L0,18 Z" fill={c} opacity={0.35} />
          <polygon points="0,10.5 1.6,13 4,14 1.6,15 0,17.5 -1.6,15 -4,14 -1.6,13" fill={c} />
          <path d="M0,0 L9,3 L13,11 L13,17 L9,25 L0,28 Z" {...shade} />
        </g>
      );
    case "star":
      return (
        <g>
          <polygon points="0,0 4.5,9 14,10 7,16.5 9,26 0,21 -9,26 -7,16.5 -14,10 -4.5,9" fill={c} />
          <path d="M0,4 L0,20 M-6,12 L6,12 M-4,8 L4,16 M4,8 L-4,16" stroke={CREAM} strokeWidth={1} opacity={0.85} />
          <polygon points="0,0 4.5,9 14,10 7,16.5 9,26 0,21" {...shade} />
        </g>
      );
    case "bell":
      return (
        <g>
          <path d="M-6,0 L6,0 L9,14 L14,22 L-14,22 L-9,14 Z" fill={c} />
          <path d="M-8,8 L8,8 L9,12 L-9,12 Z" fill={CREAM} opacity={0.9} />
          <path d="M-12,18 L12,18 L14,22 L-14,22 Z" fill={CREAM} opacity={0.6} />
          <circle cx={0} cy={24.5} r={2.5} fill={GOLD} />
          <path d="M0,0 L6,0 L9,14 L14,22 L0,22 Z" {...shade} />
        </g>
      );
    case "candy": // onion swirl
      return (
        <g>
          <path d="M0,0 C6,4 15,9 14,16 C13,22 5,24 0,30 C-5,24 -13,22 -14,16 C-15,9 -6,4 0,0 Z" fill={c} />
          <path d="M-12,9 C-4,8 6,14 13,13 M-14,17 C-6,15 4,21 12,20 M-8,24 C-3,22 3,26 6,25"
            stroke={CREAM} strokeWidth={2.4} fill="none" opacity={0.9} />
          <path d="M0,0 C6,4 15,9 14,16 C13,22 5,24 0,30 Z" {...shade} />
        </g>
      );
    case "heart":
      return (
        <g>
          <path d="M0,26 L-13,12 L-12,4 L-6,1 L0,6 L6,1 L12,4 L13,12 Z" fill={c} />
          <path d="M0,10 L3,14 L0,19 L-3,14 Z" fill={CREAM} opacity={0.9} />
          <path d="M0,26 L0,6 L6,1 L12,4 L13,12 Z" {...shade} />
        </g>
      );
    case "snowflake": // faceted gem / finial
      return (
        <g>
          <path d="M0,0 L10,8 L8,18 L0,32 L-8,18 L-10,8 Z" fill={c} />
          <path d="M-10,8 L10,8 L0,18 Z" fill={CREAM} opacity={0.75} />
          <path d="M-8,18 L8,18 L0,32 Z" fill="#000" opacity={0.08} />
          <path d="M0,0 L10,8 L8,18 L0,32 Z" {...shade} />
        </g>
      );
  }
}
