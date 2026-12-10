import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { LogoutButton } from "@/components/logout-button";
import { DemoTree } from "@/components/demo-tree";
import { Snow } from "@/components/snow";
import { GlowBlobs } from "@/components/glow-blobs";
import { WishTree } from "@/components/wish-tree";
import { FEATURED_TREE_ID } from "@/lib/featured";
import type { Ornament } from "@/lib/ornaments";

type MyTree = { id: string; recipient_name: string; unlock_at: string; ornaments: { count: number }[] };

export default async function Home() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const user = auth.user;

  const { data: featuredOrnaments } = await supabase
    .from("ornaments")
    .select("*")
    .eq("tree_id", FEATURED_TREE_ID)
    .order("created_at");
  const featured = (featuredOrnaments ?? []) as Ornament[];

  let trees: MyTree[] = [];
  if (user) {
    const { data } = await supabase
      .from("trees")
      .select("id, recipient_name, unlock_at, ornaments(count)")
      .eq("owner_id", user.id)
      .order("created_at", { ascending: false });
    trees = (data ?? []) as MyTree[];
  }

  return (
    <main className="relative min-h-screen bg-gradient-to-b from-[#fffaf0] via-[#fdf6ea] to-[#f8efe3] text-[#3d3a4b] overflow-x-hidden">
      <GlowBlobs />
      <Snow />
      <div className="relative z-10">
        <nav className="sticky top-3 z-20 mx-auto max-w-6xl mt-3 flex items-center justify-between px-5 py-3 rounded-full glass-soft">
          <Link href="/" className="font-bold text-lg">🎄 Hang a Wish</Link>
          {user ? (
            <div className="flex items-center gap-3 text-sm">
              <span className="hidden sm:inline opacity-60">{user.email}</span>
              <LogoutButton />
            </div>
          ) : (
            <div className="flex items-center gap-2 text-sm">
              <Link href="/auth/login" className="px-4 py-2 rounded-full hover:bg-white/60">Log in</Link>
              <Link href="/auth/sign-up" className="px-4 py-2 rounded-full bg-[#3d3a4b] text-white shadow-md">Sign up</Link>
            </div>
          )}
        </nav>

        <section className="mx-auto max-w-6xl px-5 pt-6 pb-12 grid gap-10 md:grid-cols-2 items-center">
          <div className="flex flex-col gap-6 text-center md:text-left">
            <h1 className="text-5xl md:text-7xl font-display font-semibold leading-[1.05]">
              A Christmas tree <span className="text-[#477657]">from all of us</span>
            </h1>
            <p className="text-lg opacity-80">
              Friends hang wishes. They open them on Christmas.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center md:justify-start">
              <Link href="/new" className="btn-primary px-7 py-4 text-lg font-semibold">
                Start a tree →
              </Link>
            </div>
            <ol className="grid gap-3 text-left text-sm">
              {[
                ["🌲", "Plant a tree", "for someone you love"],
                ["🔗", "Share the link", "friends hang wishes, no sign-up"],
                ["🎁", "Open together", "wishes stay hidden until then"],
              ].map(([icon, title, text]) => (
                <li key={title} className="flex items-start gap-3 rounded-2xl glass-soft p-3">
                  <span className="text-2xl">{icon}</span>
                  <span><b>{title}</b> · {text}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="flex justify-center">
            <DemoTree />
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 pb-12">
          <div className="rounded-[2rem] glass p-6 md:p-8 grid gap-6 md:grid-cols-[1fr_1.2fr] items-center">
            <div className="flex justify-center max-h-[420px]">
              <div className="w-full max-w-[340px]">
                <WishTree ornaments={featured} />
              </div>
            </div>
            <div className="flex flex-col gap-4 text-center md:text-left">
              <span className="self-center md:self-start rounded-full bg-white/70 border border-white px-3 py-1 text-xs font-semibold">
                🍁 Open to everyone
              </span>
              <h2 className="text-4xl md:text-5xl font-display font-semibold">Toronto Builders&apos; tree</h2>
              <p className="text-lg opacity-80">
                Leave a wish for the community. No sign-up.
              </p>
              <p className="text-sm opacity-70">
                <b className="text-[#477657] text-xl">{featured.length}</b> wishes hanging · opens Dec 24
              </p>
              <div className="flex justify-center md:justify-start">
                <Link href={`/t/${FEATURED_TREE_ID}`} className="btn-primary px-7 py-4 text-lg font-semibold">
                  Hang a wish →
                </Link>
              </div>
            </div>
          </div>
        </section>

        {user && (
          <section className="mx-auto max-w-6xl px-5 pb-16">
            <h2 className="text-3xl font-display font-semibold mb-4">Your trees</h2>
            {trees.length === 0 ? (
              <p className="opacity-70">
                No trees yet. <Link href="/new" className="underline text-[#477657]">Start one</Link>.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {trees.map((t) => {
                  const count = t.ornaments?.[0]?.count ?? 0;
                  return (
                    <Link key={t.id} href={`/t/${t.id}`}
                      className="rounded-3xl glass p-5 lift">
                      <div className="text-3xl">🎄</div>
                      <div className="mt-2 font-bold text-lg">{t.recipient_name}&apos;s tree</div>
                      <div className="text-sm opacity-70">
                        {count} {count === 1 ? "wish" : "wishes"} · opens{" "}
                        {new Date(t.unlock_at).toLocaleString("en-CA", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Toronto" })}
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>
        )}

        <footer className="text-center text-xs opacity-50 pb-8">
          Made with 💗 at Supabase Builder Day Toronto
        </footer>
      </div>
    </main>
  );
}
