import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { LogoutButton } from "@/components/logout-button";
import { DemoTree } from "@/components/demo-tree";
import { Snow } from "@/components/snow";

type MyTree = { id: string; recipient_name: string; unlock_at: string; ornaments: { count: number }[] };

export default async function Home() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const user = auth.user;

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
    <main className="relative min-h-screen bg-gradient-to-b from-[#fff1f6] via-[#fbf7f2] to-[#eaf4ff] text-[#3d3a4b] overflow-x-hidden">
      <Snow />
      <div className="relative z-10">
        <nav className="mx-auto max-w-6xl flex items-center justify-between px-5 py-4">
          <Link href="/" className="font-bold text-lg">🎄 Hang a Wish</Link>
          {user ? (
            <div className="flex items-center gap-3 text-sm">
              <span className="hidden sm:inline opacity-60">{user.email}</span>
              <LogoutButton />
            </div>
          ) : (
            <div className="flex items-center gap-2 text-sm">
              <Link href="/auth/login" className="px-3 py-2 rounded-lg hover:bg-white/70">Log in</Link>
              <Link href="/auth/sign-up" className="px-3 py-2 rounded-lg bg-[#3d3a4b] text-white">Sign up</Link>
            </div>
          )}
        </nav>

        <section className="mx-auto max-w-6xl px-5 pt-6 pb-12 grid gap-10 md:grid-cols-2 items-center">
          <div className="flex flex-col gap-6 text-center md:text-left">
            <h1 className="text-4xl md:text-6xl font-bold leading-tight">
              A Christmas tree <span className="text-[#e88fb0]">from all of us</span>
            </h1>
            <p className="text-lg opacity-80">
              Start a tree for someone you love. Friends and family each hang an
              ornament with a wish. They unwrap them all at the moment you choose.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center md:justify-start">
              <Link href="/new" className="rounded-xl bg-[#e88fb0] hover:bg-[#d9779c] text-white px-6 py-4 text-lg font-semibold shadow-lg shadow-[#e88fb0]/30">
                Start a tree →
              </Link>
            </div>
            <ol className="grid gap-3 text-left text-sm">
              {[
                ["🌲", "Plant a tree", "for Mom, your best friend, your team."],
                ["🔗", "Share the link", "everyone hangs a wish. No sign-up needed."],
                ["🎁", "Unwrap together", "wishes stay hidden until the big moment."],
              ].map(([icon, title, text]) => (
                <li key={title} className="flex items-start gap-3 rounded-xl bg-white/70 border border-[#c3b1e1]/30 p-3">
                  <span className="text-2xl">{icon}</span>
                  <span><b>{title}</b>: {text}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="flex justify-center">
            <DemoTree />
          </div>
        </section>

        {user && (
          <section className="mx-auto max-w-6xl px-5 pb-16">
            <h2 className="text-2xl font-bold mb-4">Your trees</h2>
            {trees.length === 0 ? (
              <p className="opacity-70">
                No trees yet. <Link href="/new" className="underline text-[#d9779c]">Plant your first one</Link>.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {trees.map((t) => {
                  const count = t.ornaments?.[0]?.count ?? 0;
                  return (
                    <Link key={t.id} href={`/t/${t.id}`}
                      className="rounded-2xl bg-white/85 border border-[#c3b1e1]/40 p-5 hover:shadow-lg hover:shadow-[#c3b1e1]/30 transition">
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
