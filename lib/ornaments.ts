export const STYLES = ["ball", "star", "bell", "candy", "heart", "snowflake"] as const;
export type OrnamentStyle = (typeof STYLES)[number];

export const STYLE_LABELS: Record<OrnamentStyle, string> = {
  ball: "Bauble",
  star: "Star",
  bell: "Bell",
  candy: "Candy cane",
  heart: "Heart",
  snowflake: "Snowflake",
};

export const COLORS = ["#c0392b", "#d4af37", "#2e86de", "#8e44ad", "#e67e22", "#ecf0f1", "#16a085", "#e84393"];

export type Ornament = {
  id: string;
  tree_id: string;
  author_name: string;
  style: OrnamentStyle;
  color: string;
  slot: number;
  weight: number;
  created_at: string;
};

export type Tree = {
  id: string;
  owner_id: string;
  recipient_name: string;
  unlock_at: string;
  gift_secret: string;
};

// Tree drawing lives in a 400 x 520 viewBox, tip at (200, 30)
const ROWS = [1, 2, 3, 3, 4, 4, 5, 5, 6, 7]; // 40 slots
export const SLOTS: { x: number; y: number }[] = (() => {
  const out: { x: number; y: number }[] = [];
  ROWS.forEach((count, row) => {
    const y = 95 + row * 36;
    const half = ((y - 30) / 430) * 175 * 0.78;
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0.5 : i / (count - 1);
      const jitter = (((row * 7 + i * 13) % 9) - 4) * 2.5;
      out.push({ x: 200 - half + t * 2 * half + jitter, y: y + ((i * 5 + row) % 3) * 4 });
    }
  });
  return out;
})();

export function neighbours(slot: number, radius = 80): number[] {
  const a = SLOTS[slot];
  return SLOTS.map((b, i) => ({ i, d: Math.hypot(a.x - b.x, a.y - b.y) }))
    .filter(({ i, d }) => i !== slot && d < radius)
    .map(({ i }) => i);
}
