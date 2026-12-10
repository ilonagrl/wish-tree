"use client";

import { useEffect, useState } from "react";

export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}

export function Countdown({ target, className = "" }: { target: string; className?: string }) {
  const now = useNow();
  if (now === null) return null;
  const ms = Math.max(0, new Date(target).getTime() - now);
  const s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const parts = [
    ...(d ? [[d, "d"]] : []),
    [h, "h"],
    [m, "m"],
    [sec, "s"],
  ] as [number, string][];
  return (
    <div className={`flex gap-2 justify-center font-mono ${className}`}>
      {parts.map(([v, u]) => (
        <div key={u} className="rounded-lg bg-white/80 border border-[#c3b1e1]/30 px-3 py-2 min-w-14 text-center">
          <div className="text-2xl font-bold tabular-nums">{String(v).padStart(2, "0")}</div>
          <div className="text-[10px] uppercase opacity-60">{u}</div>
        </div>
      ))}
    </div>
  );
}
