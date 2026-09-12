"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useLocationStore } from "@/stores/location";
import { LocationGate } from "./location-gate";
import { Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatInr } from "@/lib/money";
import { mapProvider } from "@/lib/maps/provider";
import { RADIUS_OPTIONS } from "@/lib/geo";
import type { NearbyPharmacy } from "@/types";

const PharmacyMap = dynamic(() => import("./pharmacy-map").then((m) => m.PharmacyMap), { ssr: false });

export function PharmacyExplorer({ medicineId }: { medicineId?: string }) {
  const { lat, lng, radiusKm, setRadius, label } = useLocationStore();
  const [sort, setSort] = useState("distance");
  const [openNow, setOpenNow] = useState(false);
  const [selected, setSelected] = useState<string>();
  const [sheet, setSheet] = useState<"peek" | "open">("peek");

  const { data, isLoading } = useQuery({
    queryKey: ["nearby", lat, lng, radiusKm, sort, openNow, medicineId],
    enabled: lat != null && lng != null,
    queryFn: async () => {
      const params = new URLSearchParams({
        lat: String(lat),
        lng: String(lng),
        radius: String(radiusKm),
        sort,
        openNow: String(openNow),
      });
      if (medicineId) params.set("medicineId", medicineId);
      const res = await fetch(`/api/pharmacies/nearby?${params}`);
      return res.json();
    },
  });
  const pharmacies = useMemo(() => data?.data?.pharmacies ?? [], [data]);

  const empty = !isLoading && pharmacies.length === 0;

  const list = useMemo(
    () =>
      pharmacies.map((p: NearbyPharmacy) => (
        <article
          key={p.id}
          className={`rounded-2xl border p-4 ${selected === p.id ? "border-brand bg-brand/5" : "border-line bg-card"}`}
          onClick={() => setSelected(p.id)}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <Link href={`/pharmacy/${p.slug}`} className="font-semibold hover:underline">
                {p.name}
              </Link>
              <div className="mt-1 flex flex-wrap gap-1">
                {p.verified ? <Badge>Verified</Badge> : <Badge tone="warn">Unverified</Badge>}
                <Badge tone="muted">⭐ {p.ratingAverage.toFixed(1)}</Badge>
                <Badge tone={p.openState === "CLOSED" ? "warn" : "good"}>{p.openState.replace("_", " ")}</Badge>
              </div>
              <p className="mt-2 text-sm text-muted">
                {p.distanceKm} km · {p.address}
              </p>
            </div>
            {p.startingPricePaise ? (
              <p className="text-lg font-semibold">{formatInr(p.startingPricePaise)}</p>
            ) : null}
          </div>
          <div className="mt-3 flex gap-2">
            <Link href={`/pharmacy/${p.slug}`}>
              <Button size="sm" variant="outline">
                View
              </Button>
            </Link>
            <a href={mapProvider.getDirectionsUrl({ lat: lat!, lng: lng! }, p)} target="_blank" rel="noreferrer">
              <Button size="sm" variant="ghost">
                Directions
              </Button>
            </a>
          </div>
        </article>
      )),
    [pharmacies, selected, lat, lng],
  );

  return (
    <div className="flex h-[calc(100vh-64px)] flex-col md:grid md:grid-cols-[minmax(280px,420px)_1fr]">
      <section className="hidden overflow-y-auto border-r border-line p-4 md:block">
        <LocationGate />
        <div className="my-4 flex flex-wrap gap-2">
          {RADIUS_OPTIONS.map((r) => (
            <button
              key={r}
              onClick={() => setRadius(r)}
              className={`rounded-full px-3 py-1 text-xs ${radiusKm === r ? "bg-brand text-white" : "bg-white"}`}
            >
              {r} km
            </button>
          ))}
          <button onClick={() => setOpenNow((v) => !v)} className={`rounded-full px-3 py-1 text-xs ${openNow ? "bg-brand text-white" : "bg-white"}`}>
            Open now
          </button>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-full border border-line bg-white px-3 py-1 text-xs">
            <option value="distance">Nearest</option>
            <option value="price">Cheapest</option>
            <option value="rating">Highest rated</option>
            <option value="open">Open now</option>
          </select>
        </div>
        {isLoading ? <p className="text-sm text-muted">Loading pharmacies…</p> : null}
        {empty ? (
          <div className="rounded-2xl border border-dashed border-line p-6 text-center">
            <p className="font-medium">No pharmacies found nearby.</p>
            <p className="mt-1 text-sm text-muted">Try increasing your search radius.</p>
            <div className="mt-3 flex justify-center gap-2">
              <Button size="sm" onClick={() => setRadius(Math.min(20, radiusKm === 20 ? 20 : RADIUS_OPTIONS.find((r) => r > radiusKm) ?? 20))}>
                Increase Radius
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">{list}</div>
        )}
      </section>
      <section className="relative min-h-[55vh] flex-1">
        {lat && lng ? (
          <PharmacyMap lat={lat} lng={lng} pharmacies={pharmacies} selectedId={selected} onSelect={setSelected} />
        ) : null}
        <div className="absolute inset-x-0 bottom-0 md:hidden">
          <div className="rounded-t-3xl border border-line bg-card p-4 shadow-2xl" style={{ maxHeight: sheet === "open" ? "70vh" : "34vh", overflow: "auto" }}>
            <button className="mx-auto mb-3 block h-1.5 w-12 rounded-full bg-black/15" onClick={() => setSheet((s) => (s === "open" ? "peek" : "open"))} aria-label="Toggle list" />
            <p className="mb-3 text-sm text-muted">Near {label}</p>
            <div className="space-y-3">{list}</div>
          </div>
        </div>
      </section>
    </div>
  );
}
