"use client";

import { useMemo, useState } from "react";
import { formatInr } from "@/lib/money";
import { relativeUpdated, getFreshness } from "@/lib/freshness";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/card";

type Item = {
  id: string;
  pricePaise: number;
  mrpPaise: number;
  stockQuantity: number;
  availability: string;
  updatedAt: string | Date;
  medicine: { name: string; genericName: string; slug: string };
};

export function PharmacyInventorySearch({ items }: { items: Item[] }) {
  const [q, setQ] = useState("");
  const filtered = useMemo(
    () => items.filter((i) => `${i.medicine.name} ${i.medicine.genericName}`.toLowerCase().includes(q.toLowerCase())),
    [items, q],
  );
  return (
    <div className="mt-4">
      <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search medicines in this pharmacy" />
      <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-card">
        {filtered.map((item) => {
          const fresh = getFreshness(new Date(item.updatedAt));
          return (
            <li key={item.id} className="flex items-center justify-between gap-3 px-4 py-3">
              <div>
                <p className="font-medium">{item.medicine.name}</p>
                <p className="text-xs text-muted">
                  {item.medicine.genericName} · {item.availability.replace("_", " ")} · {relativeUpdated(new Date(item.updatedAt))}
                  {fresh === "STALE" ? " · Price may be outdated" : ""}
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold">{formatInr(item.pricePaise)}</p>
                <p className="text-xs text-muted">MRP {formatInr(item.mrpPaise)}</p>
                {item.mrpPaise > item.pricePaise ? (
                  <Badge tone="good">Save {formatInr(item.mrpPaise - item.pricePaise)}</Badge>
                ) : null}
              </div>
            </li>
          );
        })}
        {filtered.length === 0 ? <li className="p-6 text-sm text-muted">No matching medicines in this pharmacy.</li> : null}
      </ul>
    </div>
  );
}
