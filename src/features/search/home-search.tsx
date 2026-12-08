"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Crosshair, Search } from "lucide-react";
import { Button } from "@/components/ui/button";

const POPULAR = ["Dolo 650", "Cetirizine", "ORS", "Vitamin D3", "Azithromycin", "Pantoprazole"];

export function HomeSearch() {
  const router = useRouter();
  const [q, setQ] = useState("");

  function search(term: string) {
    const value = term.trim();
    if (value) router.push(`/medicines?q=${encodeURIComponent(value)}`);
  }

  return (
    <div className="mt-8">
      <form
        className="flex flex-col gap-2 rounded-2xl border border-white/20 bg-white/10 p-2 backdrop-blur-md sm:flex-row sm:items-center"
        onSubmit={(e) => {
          e.preventDefault();
          search(q);
        }}
      >
        <div className="flex flex-1 items-center gap-2 px-3">
          <Search className="h-5 w-5 shrink-0 text-white/60" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search Dolo 650, Paracetamol, ORS…"
            aria-label="Search medicine"
            className="h-11 w-full bg-transparent text-sm text-white outline-none placeholder:text-white/50"
          />
        </div>
        <div className="flex gap-2">
          <Button type="submit" variant="white" className="flex-1 sm:flex-none">
            Search medicine
          </Button>
          <Button
            type="button"
            variant="accent"
            className="flex-1 sm:flex-none"
            onClick={() => router.push("/map?locate=1")}
          >
            <Crosshair className="h-4 w-4" /> Near me
          </Button>
        </div>
      </form>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-white/60">
        <span className="uppercase tracking-wider">Popular:</span>
        {POPULAR.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => search(p)}
            className="rounded-full border border-white/20 bg-white/5 px-2.5 py-1 text-white/80 transition hover:bg-white/15"
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  );
}
