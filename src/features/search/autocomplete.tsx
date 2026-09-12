"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import Link from "next/link";
import { formatInr } from "@/lib/money";

export function MedicineAutocomplete() {
  const [q, setQ] = useState("");
  const [debounced, setDebounced] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setDebounced(q), 250);
    return () => clearTimeout(t);
  }, [q]);
  const { data } = useQuery({
    queryKey: ["med-search", debounced],
    enabled: debounced.length >= 2,
    queryFn: async () => {
      const res = await fetch(`/api/medicines/search?q=${encodeURIComponent(debounced)}`);
      return res.json();
    },
  });
  const medicines = data?.data?.medicines ?? [];
  return (
    <div className="relative">
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Dolo 650, Cetirizine, Azithromycin..."
        className="h-12 w-full rounded-2xl border border-line bg-white px-4 text-sm outline-none ring-brand focus:ring-2"
        aria-label="Search medicines"
      />
      {medicines.length ? (
        <ul className="absolute z-20 mt-2 w-full overflow-hidden rounded-2xl border border-line bg-card shadow-lg">
          {medicines.map((m: { id: string; slug: string; name: string; genericName: string; strength: string | null; dosageForm: string; manufacturerName: string | null }) => (
            <li key={m.id}>
              <Link href={`/medicine/${m.slug}`} className="block px-4 py-3 hover:bg-background">
                <p className="font-medium">{m.name}</p>
                <p className="text-xs text-muted">
                  {m.genericName} {m.strength} · {m.dosageForm} {m.manufacturerName ? `· ${m.manufacturerName}` : ""}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export function Price({ paise }: { paise: number }) {
  return <span className="font-semibold">{formatInr(paise)}</span>;
}
