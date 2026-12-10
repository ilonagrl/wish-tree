"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Tree = { id: string; recipient_name: string; unlock_at: string };

// Placeholder: full tree view comes in the next step
export default function TreePage() {
  const { id } = useParams<{ id: string }>();
  const [tree, setTree] = useState<Tree | null>(null);

  useEffect(() => {
    createClient()
      .from("trees")
      .select("id, recipient_name, unlock_at")
      .eq("id", id)
      .single()
      .then(({ data }) => setTree(data));
  }, [id]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#0b1530] text-[#fdf6e3]">
      {tree ? (
        <div className="text-center">
          <div className="text-6xl">🎄</div>
          <h1 className="text-3xl font-bold mt-4">{tree.recipient_name}&apos;s Wish Tree</h1>
          <p className="mt-2 opacity-70">Opens {new Date(tree.unlock_at).toLocaleString()}</p>
        </div>
      ) : (
        <p className="opacity-70">Loading tree…</p>
      )}
    </main>
  );
}
