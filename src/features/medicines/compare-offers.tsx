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
import type { MedicineOffer } from "@/types";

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
  const offers = data?.data?.offers ?? [];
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

  return (
    <section className="mt-10">
      <h2 className="font-serif text-2xl">Available nearby</h2>
      <div className="mt-4">
        <LocationGate />
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {[
          ["price", "Cheapest"],
          ["distance", "Nearest"],
          ["rating", "Highest rated"],
          ["open", "Open now"],
        ].map(([v, l]) => (
          <button key={v} onClick={() => setSort(v)} className={`rounded-full px-3 py-1 text-xs ${sort === v ? "bg-brand text-white" : "bg-white"}`}>
            {l}
          </button>
        ))}
      </div>
      {isLoading ? <p className="mt-6 text-sm text-muted">Comparing nearby prices…</p> : null}
      <div className="mt-6 space-y-3">
        {offers.map((o: MedicineOffer) => (
          <article key={o.pharmacyId} className="rounded-2xl border border-line bg-card p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <Link href={`/pharmacy/${o.slug}`} className="font-semibold hover:underline">
                  {o.name}
                </Link>
                <div className="mt-1 flex flex-wrap gap-1">
                  {o.verified ? <Badge>Verified</Badge> : null}
                  {o.badges?.includes("LOWEST_PRICE") ? <Badge tone="good">Lowest price</Badge> : null}
                  {o.badges?.includes("NEAREST") ? <Badge>Nearest</Badge> : null}
                  {o.badges?.includes("BEST_RATED") ? <Badge>Best rated</Badge> : null}
                  <Badge tone="muted">⭐ {o.ratingAverage.toFixed(1)}</Badge>
                  <Badge tone={o.openState === "CLOSED" ? "warn" : "good"}>{o.openState.replace("_", " ")}</Badge>
                </div>
                <p className="mt-2 text-sm text-muted">
                  {o.distanceKm} km · {o.availability.replace("_", " ")} · {o.updatedLabel}
                  {o.freshness === "STALE" ? " · Price may be outdated" : ""}
                </p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-semibold">{formatInr(o.pricePaise)}</p>
                <p className="text-xs text-muted">MRP {formatInr(o.mrpPaise)}</p>
                {o.savePaise > 0 ? <p className="text-xs text-emerald-700">Save {formatInr(o.savePaise)}</p> : null}
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <Link href={`/pharmacy/${o.slug}`}>
                <Button size="sm" variant="outline">
                  View
                </Button>
              </Link>
              <Button size="sm" onClick={() => request.mutate(o.pharmacyId)} disabled={request.isPending}>
                Request / Reserve
              </Button>
            </div>
          </article>
        ))}
        {!isLoading && offers.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line p-6 text-sm text-muted">
            No nearby pharmacies currently list this medicine. Try a larger radius.
          </p>
        ) : null}
      </div>
    </section>
  );
}
