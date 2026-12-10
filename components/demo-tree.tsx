"use client";

import { WishTree } from "@/components/wish-tree";
import { COLORS, STYLES, type Ornament } from "@/lib/ornaments";

// Static sample ornaments for the landing page preview
const SAMPLE: Ornament[] = [2, 5, 7, 9, 12, 14, 17, 19, 22, 24, 27, 30, 33, 36, 38].map((slot, i) => ({
  id: `demo-${slot}`,
  tree_id: "demo",
  author_name: "",
  style: STYLES[i % STYLES.length],
  color: COLORS[(i * 3) % COLORS.length],
  slot,
  weight: (i % 3) + 1,
  created_at: "",
}));

export function DemoTree() {
  return <WishTree ornaments={SAMPLE} />;
}
