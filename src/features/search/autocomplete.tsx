"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Search, Store } from "lucide-react";

type MedResult = {
  id: string;
  slug: string;
  name: string;
  genericName: string;
  strength: string | null;
  dosageForm: string;
  manufacturerName: string | null;
  prescriptionRequired: boolean;
};

type PharmacyResult = {
  id: string;
  slug: string;
  name: string;
  city: string;
  address: string;
};

const POPULAR = ["Dolo 650", "Paracetamol", "Cetirizine", "Azithromycin", "ORS", "Pantoprazole", "Vitamin C"];

export function MedicineAutocomplete({ defaultValue = "" }: { defaultValue?: string }) {
  const router = useRouter();
  const [q, setQ] = useState(defaultValue);
  const [debounced, setDebounced] = useState(defaultValue);
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(-1);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(q), 220);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setFocused(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const { data, isFetching } = useQuery({
    queryKey: ["global-search", debounced],
    enabled: debounced.trim().length >= 2,
    queryFn: async () => {
      const res = await fetch(`/api/search?q=${encodeURIComponent(debounced)}`);
      const json = await res.json();
      return (json.data ?? { medicines: [], pharmacies: [] }) as {
        medicines: MedResult[];
        pharmacies: PharmacyResult[];
      };
    },
  });

  const medicines = data?.medicines ?? [];
  const pharmacies = data?.pharmacies ?? [];
  const items = useMemo(() => {
    const meds = data?.medicines ?? [];
    const pharms = data?.pharmacies ?? [];
    return [
      ...meds.map((m) => ({ type: "medicine" as const, href: `/medicine/${m.slug}`, id: m.id })),
      ...pharms.map((p) => ({ type: "pharmacy" as const, href: `/pharmacy/${p.slug}`, id: p.id })),
    ];
  }, [data]);

  const open = focused && debounced.trim().length >= 2;
  const hasResults = medicines.length + pharmacies.length > 0;

  function go(href: string) {
    setFocused(false);
    router.push(href);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") {
      setFocused(false);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(items.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(-1, i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (active >= 0 && items[active]) go(items[active].href);
      else if (q.trim()) go(`/medicines?q=${encodeURIComponent(q.trim())}`);
    }
  }

  return (
    <div ref={boxRef} className="relative">
      <div className="flex items-center gap-2 rounded-2xl border border-line bg-white px-4 shadow-soft focus-within:ring-2 focus-within:ring-brand">
        <Search className="h-5 w-5 text-muted" />
        <input
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setActive(-1);
          }}
          onFocus={() => setFocused(true)}
          onKeyDown={onKeyDown}
          placeholder="Search Dolo 650, Cetirizine, Azithromycin…"
          className="h-14 w-full bg-transparent text-sm outline-none placeholder:text-muted"
          aria-label="Search medicines and pharmacies"
          role="combobox"
          aria-expanded={open}
          aria-controls="search-results"
          aria-autocomplete="list"
        />
        {isFetching ? <Loader2 className="h-4 w-4 animate-spin text-muted" /> : null}
        {q ? (
          <button
            type="button"
            onClick={() => {
              setQ("");
              setDebounced("");
            }}
            className="text-xs text-muted hover:text-foreground"
          >
            Clear
          </button>
        ) : null}
      </div>

      {!open ? (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
          <span className="uppercase tracking-wider">Try:</span>
          {POPULAR.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => {
                setQ(p);
                setDebounced(p);
                setFocused(true);
              }}
              className="rounded-full border border-line bg-white px-2.5 py-1 transition hover:border-brand/40 hover:text-foreground"
            >
              {p}
            </button>
          ))}
        </div>
      ) : null}

      {open ? (
        <div
          id="search-results"
          role="listbox"
          className="absolute z-30 mt-2 w-full overflow-hidden rounded-2xl border border-line bg-card shadow-lift"
        >
          {!hasResults && !isFetching ? (
            <div className="p-5 text-sm">
              <p className="font-medium">No matches for “{debounced}”.</p>
              <p className="mt-1 text-muted">Try a generic name like “Paracetamol”, a brand like “Dolo”, or a category.</p>
            </div>
          ) : null}

          {medicines.length ? (
            <div className="p-2">
              <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted">Medicines</p>
              {medicines.map((m, idx) => (
                <Link
                  key={m.id}
                  href={`/medicine/${m.slug}`}
                  role="option"
                  aria-selected={active === idx}
                  onMouseEnter={() => setActive(idx)}
                  onClick={() => setFocused(false)}
                  className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 ${active === idx ? "bg-brand/10" : "hover:bg-background"}`}
                >
                  <span>
                    <span className="block text-sm font-medium">{m.name}</span>
                    <span className="block text-xs text-muted">
                      {m.genericName} {m.strength ?? ""} · {m.dosageForm}
                    </span>
                  </span>
                  {m.prescriptionRequired ? (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">Rx</span>
                  ) : null}
                </Link>
              ))}
            </div>
          ) : null}

          {pharmacies.length ? (
            <div className="border-t border-line p-2">
              <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted">Pharmacies</p>
              {pharmacies.map((p, idx) => {
                const index = medicines.length + idx;
                return (
                  <Link
                    key={p.id}
                    href={`/pharmacy/${p.slug}`}
                    role="option"
                    aria-selected={active === index}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => setFocused(false)}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${active === index ? "bg-brand/10" : "hover:bg-background"}`}
                  >
                    <Store className="h-4 w-4 text-accent" />
                    <span>
                      <span className="block text-sm font-medium">{p.name}</span>
                      <span className="block text-xs text-muted">{p.city}</span>
                    </span>
                  </Link>
                );
              })}
            </div>
          ) : null}

          {hasResults ? (
            <Link
              href={`/medicines?q=${encodeURIComponent(debounced)}`}
              onClick={() => setFocused(false)}
              className="block border-t border-line bg-background px-4 py-3 text-center text-sm font-semibold text-brand hover:bg-brand/5"
            >
              View all results for “{debounced}”
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export function Price({ paise }: { paise: number }) {
  return <span className="font-semibold">₹{(paise / 100).toFixed(2)}</span>;
}
