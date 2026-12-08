"use client";

import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocationStore } from "@/stores/location";
import { LocationGate } from "@/features/map/location-gate";
import { Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatInr } from "@/lib/money";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { MapPin, Store, Wallet } from "lucide-react";
import type { MedicineOffer } from "@/types";

const SORTS = [
  ["price", "Cheapest"],
  ["distance", "Nearest"],
  ["rating", "Highest rated"],
  ["open", "Open now"],
] as const;

export function CompareOffers({ medicineId }: { medicineId: string }) {
  const { lat, lng, radiusKm } = useLocationStore();
  const [sort, setSort] = useState("price");
  const { data, isLoading } = useQuery({
    queryKey: ["compare", medicineId, lat, lng, radiusKm, sort],
    enabled: lat != null && lng != null,
    queryFn: async () => {
      const res = await fetch(`/api/medicines/${medicineId}/compare?lat=${lat}&lng=${lng}&radius=${radiusKm}&sort=${sort}`);
      return res.json();
    },
  });
  const offers = (data?.data?.offers ?? []) as MedicineOffer[];
  const request = useMutation({
    mutationFn: async (pharmacyId: string) => {
      const res = await fetch("/api/medicine-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pharmacyId, medicineId, quantity: 1 }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error?.message ?? "Could not send request");
      return json;
    },
    onSuccess: () => toast.success("Request sent to the pharmacy"),
    onError: (e: Error) => toast.error(e.message),
  });

  const lowest = offers.reduce((min, o) => (o.pricePaise < min ? o.pricePaise : min), Number.MAX_SAFE_INTEGER);
  const highest = offers.reduce((max, o) => (o.pricePaise > max ? o.pricePaise : max), 0);

  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl">Available nearby</h2>
          <p className="mt-1 text-sm text-muted">
            {isLoading
              ? "Comparing nearby prices…"
              : offers.length
                ? `${offers.length} verified ${offers.length === 1 ? "pharmacy" : "pharmacies"} within ${radiusKm} km${
                    lowest !== Number.MAX_SAFE_INTEGER ? ` · from ${formatInr(lowest)}` : ""
                  }`
                : "No nearby listings yet."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {SORTS.map(([v, l]) => (
            <button
              key={v}
              onClick={() => setSort(v)}
              className={`rounded-full px-3 py-1 text-xs transition ${
                sort === v ? "bg-brand text-white" : "border border-line bg-white text-muted hover:text-foreground"
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4">
        <LocationGate />
      </div>

      <div className="mt-6 space-y-3">
        {offers.map((o) => {
          const savePct = o.mrpPaise > 0 ? Math.round((o.savePaise / o.mrpPaise) * 100) : 0;
          const isLowest = o.pricePaise === lowest;
          return (
            <article
              key={o.pharmacyId}
              className={`rounded-2xl border bg-card p-4 transition ${isLowest ? "border-brand/50 shadow-soft" : "border-line"}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/pharmacy/${o.slug}`} className="font-semibold hover:underline">
                      {o.name}
                    </Link>
                    {isLowest ? <Badge tone="good">Lowest price</Badge> : null}
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {o.verified ? <Badge>Verified</Badge> : null}
                    {o.badges?.includes("NEAREST") ? <Badge tone="brand">Nearest</Badge> : null}
                    {o.badges?.includes("BEST_RATED") ? <Badge tone="brand">Best rated</Badge> : null}
                    <Badge tone="muted">⭐ {o.ratingAverage.toFixed(1)}</Badge>
                    <Badge tone={o.openState === "CLOSED" ? "warn" : "good"}>{o.openState.replace("_", " ")}</Badge>
                  </div>
                  <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> {o.distanceKm} km
                    </span>
                    <span>· {o.availability.replace("_", " ")}</span>
                    <span>· {o.updatedLabel}</span>
                    {o.freshness === "STALE" ? <span className="text-amber-700">· Price may be outdated</span> : null}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-semibold">{formatInr(o.pricePaise)}</p>
                  <p className="text-xs text-muted">MRP {formatInr(o.mrpPaise)}</p>
                  {o.savePaise > 0 ? (
                    <p className="mt-0.5 text-xs font-semibold text-emerald-700">
                      Save {formatInr(o.savePaise)} ({savePct}%)
                    </p>
                  ) : null}
                </div>
              </div>

              {highest > lowest ? (
                <div className="mt-3 h-1.5 rounded-full bg-line">
                  <div
                    className={`h-1.5 rounded-full ${isLowest ? "bg-emerald-500" : "bg-brand/50"}`}
                    style={{ width: `${Math.max(12, Math.round((o.pricePaise / highest) * 100))}%` }}
                  />
                </div>
              ) : null}

              <div className="mt-3 flex flex-wrap gap-2">
                <Link href={`/pharmacy/${o.slug}`}>
                  <Button size="sm" variant="outline">
                    <Store className="h-3.5 w-3.5" /> View pharmacy
                  </Button>
                </Link>
                <Button size="sm" onClick={() => request.mutate(o.pharmacyId)} disabled={request.isPending}>
                  <Wallet className="h-3.5 w-3.5" /> Request / Reserve
                </Button>
              </div>
            </article>
          );
        })}

        {!isLoading && offers.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-card p-6 text-sm text-muted">
            No nearby pharmacies currently list this medicine at this radius. Try increasing the radius above, or search a
            different city.
          </div>
        ) : null}
      </div>
    </section>
  );
}
