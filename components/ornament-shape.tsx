import type { OrnamentStyle } from "@/lib/ornaments";

// Drawn with the hang point at (0,0); the ornament hangs below on a string.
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
  const len = 6 + weight * 7; // heavier wishes hang lower
  return (
    <g transform={`scale(${scale})`}>
      <line x1={0} y1={0} x2={0} y2={len} stroke="#b8a2d9" strokeWidth={1} opacity={0.9} />
      <g transform={`translate(0, ${len})`}>{shape(style, color)}</g>
    </g>
  );
}

function shape(style: OrnamentStyle, color: string) {
  switch (style) {
    case "ball":
      return (
        <g>
          <rect x={-3} y={-1} width={6} height={4} rx={1} fill="#d4af37" />
          <circle cx={0} cy={13} r={11} fill={color} />
          <circle cx={-4} cy={9} r={3} fill="#fff" opacity={0.45} />
        </g>
      );
    case "star":
      return (
        <polygon
          points="0,0 3.5,8 12,8.5 5.5,14 7.5,22.5 0,18 -7.5,22.5 -5.5,14 -12,8.5 -3.5,8"
          fill={color}
          stroke="#fff6"
          strokeWidth={0.8}
        />
      );
    case "bell":
      return (
        <g>
          <path d="M0,0 C-8,2 -9,10 -10,18 L-12,21 L12,21 L10,18 C9,10 8,2 0,0 Z" fill={color} />
          <circle cx={0} cy={23} r={2.5} fill="#d4af37" />
          <path d="M-5,6 C-6,10 -6,14 -7,17" stroke="#fff" strokeOpacity={0.45} strokeWidth={1.5} fill="none" />
        </g>
      );
    case "candy":
      return (
        <g>
          <path d="M3,26 L3,8 A6,6 0 0 0 -9,8" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />
          <path
            d="M3,26 L3,8 A6,6 0 0 0 -9,8"
            stroke={color}
            strokeWidth={5}
            fill="none"
            strokeLinecap="round"
            strokeDasharray="3 3"
          />
        </g>
      );
    case "heart":
      return (
        <path
          d="M0,22 C-14,12 -13,2 -6,2 C-3,2 -1,4 0,6 C1,4 3,2 6,2 C13,2 14,12 0,22 Z"
          fill={color}
          stroke="#fff5"
          strokeWidth={0.8}
        />
      );
    case "snowflake":
      return (
        <g stroke={color} strokeWidth={2} strokeLinecap="round" transform="translate(0,12)">
          {[0, 60, 120].map((a) => (
            <g key={a} transform={`rotate(${a})`}>
              <line x1={0} y1={-11} x2={0} y2={11} />
              <line x1={0} y1={-7} x2={-3} y2={-10} />
              <line x1={0} y1={-7} x2={3} y2={-10} />
              <line x1={0} y1={7} x2={-3} y2={10} />
              <line x1={0} y1={7} x2={3} y2={10} />
            </g>
          ))}
        </g>
      );
  }
}
