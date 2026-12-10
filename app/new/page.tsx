"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { GlowBlobs } from "@/components/glow-blobs";
import { Snow } from "@/components/snow";

// default unlock: Dec 24, 18:00 local time (this year, or next if passed)
function defaultUnlock() {
  const now = new Date();
  const d = new Date(now.getFullYear(), 11, 24, 18, 0);
  if (d < now) d.setFullYear(d.getFullYear() + 1);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function NewTreePage() {
  const router = useRouter();
  const [recipient, setRecipient] = useState("");
  const [unlockAt, setUnlockAt] = useState(defaultUnlock);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const { data, error } = await supabase
      .from("trees")
      .insert({
        recipient_name: recipient.trim(),
        unlock_at: new Date(unlockAt).toISOString(),
      })
      .select("id")
      .single();
    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }
    router.push(`/t/${data.id}`);
  }

  return (
    <main className="relative min-h-screen bg-gradient-to-b from-[#fffaf0] via-[#fdf6ea] to-[#f8efe3] text-[#3d3a4b] overflow-x-hidden">
      <GlowBlobs />
      <Snow />
      <nav className="sticky top-3 z-20 mx-auto max-w-6xl mt-3 flex items-center justify-between px-5 py-3 rounded-full glass-soft">
        <Link href="/" className="font-bold text-lg">🎄 Hang a Wish</Link>
        <Link href="/" className="px-4 py-2 rounded-full hover:bg-white/60 text-sm">← Your trees</Link>
      </nav>
      <div className="relative z-10 flex items-center justify-center p-6 min-h-[calc(100vh-5rem)]">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-md flex flex-col gap-6 rounded-3xl glass p-8"
      >
        <div className="text-center">
          <div className="text-5xl mb-2">🎄</div>
          <h1 className="text-4xl font-display font-semibold">Start a Wish Tree</h1>
          <p className="mt-2 text-sm text-[#3d3a4b]/70">
            Friends and family hang wishes for someone you love. They open
            them all at the moment you choose.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="recipient">Who is this tree for?</Label>
          <Input
            id="recipient"
            required
            maxLength={40}
            placeholder="Mom, Ana, Grandpa Joe…"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            className="bg-white/70 border-white h-11 rounded-xl text-[#3d3a4b]"
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="unlock">When can they open it?</Label>
          <Input
            id="unlock"
            type="datetime-local"
            required
            value={unlockAt}
            onChange={(e) => setUnlockAt(e.target.value)}
            className="bg-white/70 border-white h-11 rounded-xl text-[#3d3a4b] [color-scheme:light]"
          />
          <p className="text-xs text-[#3d3a4b]/60">
            Wishes stay wrapped until then — even for you.
          </p>
        </div>

        {error && <p className="text-sm text-red-500">{error}</p>}

        <Button
          type="submit"
          disabled={loading}
          className="btn-primary hover:bg-transparent text-base h-12"
        >
          {loading ? "Planting your tree…" : "Plant the tree 🌲"}
        </Button>
      </form>
      </div>
    </main>
  );
}
