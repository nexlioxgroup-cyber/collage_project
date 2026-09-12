"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatInr } from "@/lib/money";
import { relativeUpdated } from "@/lib/freshness";
import { toast } from "sonner";
import type { MedicineSearchResult } from "@/types";

type Item = {
  id: string;
  pricePaise: number;
  mrpPaise: number;
  stockQuantity: number;
  availability: string;
  updatedAt: string;
  medicine: { id: string; name: string; genericName: string; category?: { name: string } | null };
};

export function InventoryTable({ pharmacyId, items }: { pharmacyId: string; items: Item[] }) {
  const [q, setQ] = useState("");
  const [addQ, setAddQ] = useState("");
  const [price, setPrice] = useState("32");
  const [mrp, setMrp] = useState("35");
  const [stock, setStock] = useState("18");
  const filtered = useMemo(
    () => items.filter((i) => i.medicine.name.toLowerCase().includes(q.toLowerCase())),
    [items, q],
  );
  const search = useQuery({
    queryKey: ["inv-search", addQ],
    enabled: addQ.length >= 2,
    queryFn: async () => (await fetch(`/api/medicines/search?q=${encodeURIComponent(addQ)}`)).json(),
  });
  const add = useMutation({
    mutationFn: async (medicineId: string) => {
      const res = await fetch("/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pharmacyId,
          medicineId,
          price: Number(price),
          mrp: Number(mrp),
          stockQuantity: Number(stock),
          availability: Number(stock) > 0 ? "IN_STOCK" : "OUT_OF_STOCK",
        }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error?.message);
      return json;
    },
    onSuccess: () => {
      toast.success("Medicine saved");
      location.reload();
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const patch = useMutation({
    mutationFn: async ({ id, body }: { id: string; body: object }) => {
      const res = await fetch(`/api/inventory/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error?.message);
    },
    onSuccess: () => location.reload(),
  });

  return (
    <div className="mt-4">
      <div className="rounded-2xl border border-line bg-card p-4">
        <p className="font-medium">Add medicine</p>
        <div className="mt-2 grid gap-2 md:grid-cols-4">
          <Input value={addQ} onChange={(e) => setAddQ(e.target.value)} placeholder="Search Dolo 650" />
          <Input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Selling price" />
          <Input value={mrp} onChange={(e) => setMrp(e.target.value)} placeholder="MRP" />
          <Input value={stock} onChange={(e) => setStock(e.target.value)} placeholder="Stock" />
        </div>
        <ul className="mt-2 text-sm">
          {(search.data?.data?.medicines ?? []).map((m: MedicineSearchResult) => (
            <li key={m.id} className="flex items-center justify-between py-1">
              <span>
                {m.name} · {m.genericName} {m.strength} · {m.dosageForm}
              </span>
              <Button size="sm" onClick={() => add.mutate(m.id)}>
                Save medicine
              </Button>
            </li>
          ))}
        </ul>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- downloads the CSV template */}
        <a className="mt-2 inline-block text-xs text-brand" href="/api/inventory/import">
          Download CSV template
        </a>
      </div>
      <div className="mt-4 flex gap-2">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search inventory" />
      </div>
      <div className="mt-3 overflow-x-auto rounded-2xl border border-line bg-card">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-background text-xs uppercase text-muted">
            <tr>
              {["Medicine", "Category", "Price", "MRP", "Stock", "Availability", "Last updated", "Actions"].map((h) => (
                <th key={h} className="px-3 py-2 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((item) => (
              <tr key={item.id} className="border-t border-line">
                <td className="px-3 py-2">
                  <p className="font-medium">{item.medicine.name}</p>
                  <p className="text-xs text-muted">{item.medicine.genericName}</p>
                </td>
                <td className="px-3 py-2">{item.medicine.category?.name ?? "—"}</td>
                <td className="px-3 py-2">{formatInr(item.pricePaise)}</td>
                <td className="px-3 py-2">{formatInr(item.mrpPaise)}</td>
                <td className="px-3 py-2">{item.stockQuantity}</td>
                <td className="px-3 py-2">{item.availability.replace("_", " ")}</td>
                <td className="px-3 py-2 text-xs">{relativeUpdated(new Date(item.updatedAt))}</td>
                <td className="px-3 py-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      const next = Number(prompt("New stock quantity", String(item.stockQuantity)));
                      if (Number.isFinite(next)) patch.mutate({ id: item.id, body: { stockQuantity: next } });
                    }}
                  >
                    Stock
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
