"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { WishTree } from "@/components/wish-tree";
import { OrnamentShape } from "@/components/ornament-shape";
import { Countdown, useNow } from "@/components/countdown";
import { Snow } from "@/components/snow";
import { GlowBlobs } from "@/components/glow-blobs";
import type { Ornament, Tree } from "@/lib/ornaments";

export default function GiftPage() {
  const { secret } = useParams<{ secret: string }>();
  const supabase = useRef(createClient()).current;
  const now = useNow();

  const [tree, setTree] = useState<Tree | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [ornaments, setOrnaments] = useState<Ornament[]>([]);
  const [messages, setMessages] = useState<Record<string, string>>({});
  const [opened, setOpened] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<Ornament | null>(null);

  const unlocked = !!tree && now !== null && new Date(tree.unlock_at).getTime() <= now;

  useEffect(() => {
    let channel: ReturnType<typeof supabase.channel> | null = null;
    (async () => {
      const { data: t } = await supabase
        .from("trees")
        .select("id, owner_id, recipient_name, unlock_at, gift_secret")
        .eq("gift_secret", secret)
        .maybeSingle();
      if (!t) return setNotFound(true);
      setTree(t as Tree);
      const { data: os } = await supabase.from("ornaments").select("*").eq("tree_id", t.id).order("created_at");
      setOrnaments((os ?? []) as Ornament[]);
      channel = supabase
        .channel(`gift-${t.id}`)
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "ornaments", filter: `tree_id=eq.${t.id}` },
          (p) => setOrnaments((prev) => (prev.some((o) => o.id === p.new.id) ? prev : [...prev, p.new as Ornament])))
        .on("postgres_changes", { event: "UPDATE", schema: "public", table: "trees", filter: `id=eq.${t.id}` },
          (p) => setTree((cur) => (cur ? { ...cur, ...(p.new as Tree) } : cur)))
        .subscribe();
    })();
    return () => {
      if (channel) supabase.removeChannel(channel);
    };
  }, [secret, supabase]);

  // once unwrapped, the database lets us read the wishes
  useEffect(() => {
    if (!unlocked || !tree) return;
    supabase
      .from("ornament_messages")
      .select("ornament_id, message")
      .eq("tree_id", tree.id)
      .then(({ data }) => {
        const m: Record<string, string> = {};
        (data ?? []).forEach((r) => (m[r.ornament_id] = r.message));
        setMessages(m);
      });
  }, [unlocked, tree, supabase, ornaments.length]);

  function open(o: Ornament) {
    if (!unlocked) return;
    setSelected(o);
    setOpened((s) => new Set(s).add(o.id));
  }

  if (notFound) return <Centered>This gift link doesn&apos;t exist 🥲</Centered>;
  if (!tree) return <Centered>Unwrapping… 🎁</Centered>;

  return (
    <main className="relative min-h-screen bg-gradient-to-b from-[#fffaf0] via-[#fdf6ea] to-[#f8efe3] text-[#3d3a4b] overflow-x-hidden">
      <GlowBlobs />
      <Snow />
      <div className="relative z-10 mx-auto max-w-3xl px-4 py-8 flex flex-col items-center text-center">
        <Link href="/" className="text-sm opacity-60 hover:opacity-100">🎄 Hang a Wish</Link>
        <h1 className="mt-2 text-4xl md:text-6xl font-display font-semibold">
          {tree.recipient_name}, this tree is for you
        </h1>
        <p className="mt-3 text-lg">
          <span className="text-[#c94c4c] font-bold text-2xl">{ornaments.length}</span>{" "}
          {ornaments.length === 1 ? "person" : "people"} hung a wish for you 💗
        </p>

        {unlocked ? (
          <p className="mt-2 opacity-80">
            Tap an ornament to open it · {opened.size}/{ornaments.length} opened
          </p>
        ) : (
          <>
            <p className="mt-2 opacity-80">Your wishes unwrap in</p>
            <Countdown target={tree.unlock_at} className="mt-2" />
          </>
        )}

        <div className={`mt-4 w-full flex justify-center ${unlocked ? "" : "opacity-90"}`}>
          <WishTree ornaments={ornaments} glowing={unlocked} onSelect={open} />
        </div>

        {unlocked && opened.size > 0 && (
          <Link href="/new" className="mt-4 btn-primary px-6 py-3 font-semibold">
            Make a tree for someone you love →
          </Link>
        )}
      </div>

      {selected && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-[#3d3a4b]/30 backdrop-blur-sm p-4" onClick={() => setSelected(null)}>
          <div className="wish-pop w-full max-w-sm rounded-3xl glass p-6 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}>
            <svg viewBox="-20 -2 40 52" className="mx-auto h-24">
              <OrnamentShape style={selected.style} color={selected.color} weight={1} />
            </svg>
            <p className="mt-4 text-xl leading-relaxed whitespace-pre-wrap">
              “{messages[selected.id] ?? "…"}”
            </p>
            <p className="mt-4 font-semibold text-[#c94c4c]">— {selected.author_name}</p>
            <button onClick={() => setSelected(null)} className="mt-5 text-sm underline opacity-70">Close</button>
          </div>
        </div>
      )}
    </main>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return <main className="min-h-screen flex items-center justify-center bg-[#fffaf0] text-[#3d3a4b]">{children}</main>;
}
