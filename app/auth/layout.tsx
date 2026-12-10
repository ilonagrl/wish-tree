import Link from "next/link";
import { GlowBlobs } from "@/components/glow-blobs";
import { Snow } from "@/components/snow";

// Shared look for login, sign-up, password and error pages
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="auth-scope relative min-h-screen bg-gradient-to-b from-[#fffaf0] via-[#fdf6ea] to-[#f8efe3] text-[#3d3a4b] overflow-x-hidden">
      <GlowBlobs />
      <Snow />
      <div className="relative z-10">
        <nav className="sticky top-3 z-20 mx-auto max-w-6xl mt-3 flex items-center justify-between px-5 py-3 rounded-full glass-soft">
          <Link href="/" className="font-bold text-lg">🎄 Hang a Wish</Link>
          <Link href="/" className="px-4 py-2 rounded-full hover:bg-white/60 text-sm">← Home</Link>
        </nav>
        {children}
      </div>
    </main>
  );
}
