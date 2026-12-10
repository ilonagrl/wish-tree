"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { WishTree } from "@/components/wish-tree";
import { OrnamentShape } from "@/components/ornament-shape";
import { Countdown, useNow } from "@/components/countdown";
import { Snow } from "@/components/snow";
import { COLORS, STYLES, STYLE_LABELS, neighbours, type Ornament, type OrnamentStyle, type Tree } from "@/lib/ornaments";

export default function TreePage() {
  const { id } = useParams<{ id: string }>();
  const supabase = useRef(createClient()).current;
  const now = useNow();

  const [tree, setTree] = useState<Tree | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [ornaments, setOrnaments] = useState<Ornament[]>([]);
  const [dropped, setDropped] = useState<Set<string>>(new Set());
  const [nudges, setNudges] = useState<Record<string, number>>({});
  const [isOwner, setIsOwner] = useState(false);
  const [selected, setSelected] = useState<Ornament | null>(null);

  // form
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [style, setStyle] = useState<OrnamentStyle>("ball");
  const [color, setColor] = useState(COLORS[0]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hung, setHung] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  // a new ornament drops in and knocks its neighbours around ("ornament fight")
  const addOrnament = useCallback((o: Ornament) => {
    setOrnaments((prev) => {
      if (prev.some((p) => p.id === o.id)) return prev;
      const hit = new Set(neighbours(o.slot));
      setNudges((n) => {
        const next = { ...n };
        prev.filter((p) => hit.has(p.slot)).forEach((p) => (next[p.id] = (next[p.id] ?? 0) + 1));
        return next;
      });
      return [...prev, o];
    });
    setDropped((d) => new Set(d).add(o.id));
  }, []);

  useEffect(() => {
    (async () => {
      const { data: t } = await supabase
        .from("trees")
        .select("id, owner_id, recipient_name, unlock_at, gift_secret")
        .eq("id", id)
        .maybeSingle();
      if (!t) return setNotFound(true);
      setTree(t as Tree);
      const { data: os } = await supabase.from("ornaments").select("*").eq("tree_id", id).order("created_at");
      setOrnaments((os ?? []) as Ornament[]);
      const { data: u } = await supabase.auth.getUser();
      setIsOwner(u.user?.id === t.owner_id);
    })();

    const channel = supabase
      .channel(`tree-${id}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "ornaments", filter: `tree_id=eq.${id}` },
        (payload) => addOrnament(payload.new as Ornament))
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "trees", filter: `id=eq.${id}` },
        (payload) => setTree((t) => (t ? { ...t, ...(payload.new as Tree) } : t)))
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [id, supabase, addOrnament]);

  async function hang(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { data, error } = await supabase.rpc("hang_ornament", {
      p_tree_id: id,
      p_author_name: name,
      p_style: style,
      p_color: color,
      p_message: message,
    });
    setBusy(false);
    if (error) return setError(error.message);
    addOrnament(data as Ornament);
    setMessage("");
    setHung(true);
  }

  async function unlockNow() {
    const { error } = await supabase.from("trees").update({ unlock_at: new Date().toISOString() }).eq("id", id);
    if (error) setError(error.message);
  }

  function copy(text: string, label: string) {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 1500);
  }

  if (notFound)
    return <Centered>This tree doesn&apos;t exist 🥲 <Link href="/new" className="underline">Start one</Link></Centered>;
  if (!tree) return <Centered>Growing the tree… 🌱</Centered>;

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const helperLink = `${origin}/t/${tree.id}`;
  const giftLink = `${origin}/g/${tree.gift_secret}`;
  const unlocked = now !== null && new Date(tree.unlock_at).getTime() <= now;
  const shareText = `Help me decorate ${tree.recipient_name}'s Christmas tree 🎄 Hang a wish: ${helperLink}`;

  return (
    <main className="relative min-h-screen bg-gradient-to-b from-[#07102a] via-[#0b1530] to-[#13254d] text-[#fdf6e3] overflow-x-hidden">
      <Snow />
      <div className="relative z-10 mx-auto max-w-6xl px-4 py-8 grid gap-8 lg:grid-cols-[1fr_380px] items-start">
        {/* tree */}
        <section className="flex flex-col items-center text-center">
          <Link href="/" className="text-sm opacity-60 hover:opacity-100">🎄 Hang a Wish</Link>
          <h1 className="mt-2 text-4xl md:text-5xl font-bold">
            {tree.recipient_name}&apos;s Wish Tree
          </h1>
          <p className="mt-2 opacity-80">
            <span className="text-[#f9d71c] font-bold text-xl">{ornaments.length}</span>{" "}
            {ornaments.length === 1 ? "wish" : "wishes"} hanging ·{" "}
            {unlocked ? "unwrapped! 🎁" : "opens in"}
          </p>
          {!unlocked && <Countdown target={tree.unlock_at} className="mt-3" />}
          <div className="mt-4 w-full flex justify-center">
            <WishTree ornaments={ornaments} dropped={dropped} nudges={nudges} onSelect={setSelected} />
          </div>
          {selected && (
            <div className="mt-2 rounded-xl bg-black/40 border border-[#d4af37]/30 px-4 py-3 text-sm">
              🎁 From <b>{selected.author_name}</b> — wrapped until{" "}
              {new Date(tree.unlock_at).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}
            </div>
          )}
        </section>

        {/* side panel */}
        <aside className="flex flex-col gap-4">
          {isOwner && (
            <div className="rounded-2xl border border-[#d4af37]/40 bg-[#0f1f45]/90 p-5 flex flex-col gap-3">
              <h2 className="font-bold text-lg">Your tree ✨</h2>
              <p className="text-sm opacity-80">1. Share this with family & friends so they can hang wishes:</p>
              <div className="flex gap-2">
                <button onClick={() => copy(helperLink, "helper")} className="flex-1 rounded-lg bg-[#c0392b] hover:bg-[#a93226] px-3 py-2 text-sm font-semibold">
                  {copied === "helper" ? "Copied! ✓" : "Copy helper link"}
                </button>
                <a href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noreferrer"
                  className="rounded-lg bg-[#25d366] text-black px-3 py-2 text-sm font-semibold">WhatsApp</a>
              </div>
              <p className="text-sm opacity-80">2. Send this one only to {tree.recipient_name}:</p>
              <button onClick={() => copy(giftLink, "gift")} className="rounded-lg border border-[#d4af37] text-[#f9d71c] px-3 py-2 text-sm font-semibold hover:bg-[#d4af37]/10">
                {copied === "gift" ? "Copied! ✓" : `🎁 Copy gift link for ${tree.recipient_name}`}
              </button>
              {!unlocked && (
                <button onClick={unlockNow} className="text-xs opacity-60 hover:opacity-100 underline self-start">
                  Unwrap now (demo)
                </button>
              )}
              {unlocked && (
                <Link href={`/g/${tree.gift_secret}`} className="text-sm underline text-[#f9d71c]">Open the gift view →</Link>
              )}
            </div>
          )}

          {unlocked ? (
            <div className="rounded-2xl border border-[#d4af37]/30 bg-[#0f1f45]/90 p-5 text-center">
              <p className="text-lg font-bold">This tree has been unwrapped 🎁</p>
              <Link href="/new" className="mt-3 inline-block rounded-lg bg-[#c0392b] px-4 py-2 font-semibold">
                Make a tree for someone you love →
              </Link>
            </div>
          ) : hung ? (
            <div className="rounded-2xl border border-[#d4af37]/30 bg-[#0f1f45]/90 p-5 text-center flex flex-col gap-3">
              <div className="text-4xl">🎉</div>
              <p className="text-lg font-bold">Your wish is on {tree.recipient_name}&apos;s tree!</p>
              <p className="text-sm opacity-80">It stays wrapped until the big moment.</p>
              <Link href="/new" className="rounded-lg bg-[#c0392b] hover:bg-[#a93226] px-4 py-3 font-semibold">
                Make a tree for someone you love →
              </Link>
              <button onClick={() => setHung(false)} className="text-sm underline opacity-70">Hang another wish</button>
            </div>
          ) : (
            <form onSubmit={hang} className="rounded-2xl border border-[#d4af37]/30 bg-[#0f1f45]/90 p-5 flex flex-col gap-4">
              <h2 className="font-bold text-lg">Hang a wish for {tree.recipient_name} 🎄</h2>

              <div className="grid grid-cols-6 gap-1">
                {STYLES.map((s) => (
                  <button type="button" key={s} title={STYLE_LABELS[s]} onClick={() => setStyle(s)}
                    className={`rounded-lg p-1 ${style === s ? "bg-white/15 ring-2 ring-[#d4af37]" : "hover:bg-white/5"}`}>
                    <svg viewBox="-16 -2 32 44" className="w-full h-10">
                      <OrnamentShape style={s} color={color} weight={1} />
                    </svg>
                  </button>
                ))}
              </div>
              <div className="flex gap-2 flex-wrap">
                {COLORS.map((c) => (
                  <button type="button" key={c} onClick={() => setColor(c)} aria-label={c}
                    className={`h-7 w-7 rounded-full border-2 ${color === c ? "border-white scale-110" : "border-transparent"}`}
                    style={{ background: c }} />
                ))}
              </div>

              <textarea required maxLength={280} rows={4} value={message} onChange={(e) => setMessage(e.target.value)}
                placeholder={`What do you wish for ${tree.recipient_name}?`}
                className="rounded-lg bg-[#0b1530] border border-[#d4af37]/40 p-3 text-sm placeholder:text-[#fdf6e3]/40" />
              <div className="flex justify-between text-xs opacity-60 -mt-3">
                <span>Longer wish = heavier ornament 😉</span>
                <span>{message.length}/280</span>
              </div>
              <input required maxLength={40} value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name"
                className="rounded-lg bg-[#0b1530] border border-[#d4af37]/40 p-3 text-sm placeholder:text-[#fdf6e3]/40" />

              {error && <p className="text-sm text-red-400">{error}</p>}
              <button disabled={busy} className="rounded-lg bg-[#c0392b] hover:bg-[#a93226] px-4 py-3 font-semibold disabled:opacity-60">
                {busy ? "Hanging…" : "Hang it on the tree ✨"}
              </button>
              <p className="text-xs opacity-60 text-center">
                Nobody can read it until the tree is unwrapped 🎁
              </p>
            </form>
          )}
        </aside>
      </div>
    </main>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen flex items-center justify-center gap-2 bg-[#0b1530] text-[#fdf6e3]">{children}</main>
  );
}
