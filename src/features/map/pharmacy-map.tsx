"use client";

import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import { mapProvider } from "@/lib/maps/provider";
import Link from "next/link";
import { formatInr } from "@/lib/money";

const pharmacyIcon = new L.DivIcon({
  className: "",
  html: `<div style="width:28px;height:28px;border-radius:999px;background:#0f6e64;color:white;display:grid;place-items:center;font-size:16px;box-shadow:0 6px 16px rgba(15,110,100,.35)">🏥</div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});
const youIcon = new L.DivIcon({
  className: "",
  html: `<div style="width:18px;height:18px;border-radius:999px;background:#c45c26;border:3px solid white;box-shadow:0 0 0 6px rgba(196,92,38,.25)"></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

export type MapPharmacy = {
  id: string;
  slug: string;
  name: string;
  latitude: number;
  longitude: number;
  distanceKm: number;
  ratingAverage: number;
  openState: string;
  verified: boolean;
  startingPricePaise?: number | null;
  matchingMedicines?: number;
};

function Recenter({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng]);
  }, [lat, lng, map]);
  return null;
}

export function PharmacyMap({
  lat,
  lng,
  pharmacies,
  selectedId,
  onSelect,
}: {
  lat: number;
  lng: number;
  pharmacies: MapPharmacy[];
  selectedId?: string;
  onSelect?: (id: string) => void;
}) {
  return (
    <MapContainer center={[lat, lng]} zoom={13} className="h-full w-full rounded-none" scrollWheelZoom>
      <TileLayer attribution={mapProvider.attribution} url={mapProvider.tileUrl} />
      <Recenter lat={lat} lng={lng} />
      <Marker position={[lat, lng]} icon={youIcon}>
        <Popup>You</Popup>
      </Marker>
      {pharmacies.map((p) => (
        <Marker
          key={p.id}
          position={[p.latitude, p.longitude]}
          icon={pharmacyIcon}
          eventHandlers={{ click: () => onSelect?.(p.id) }}
          opacity={selectedId && selectedId !== p.id ? 0.65 : 1}
        >
          <Popup>
            <div className="min-w-48 text-sm">
              <p className="font-semibold">{p.name}</p>
              {p.verified ? <p className="text-emerald-700">Verified</p> : <p>Unverified</p>}
              <p>
                {p.distanceKm} km · ⭐ {p.ratingAverage.toFixed(1)} · {p.openState.replace("_", " ")}
              </p>
              {p.matchingMedicines ? <p>{p.matchingMedicines} matching medicines</p> : null}
              {p.startingPricePaise ? <p>From {formatInr(p.startingPricePaise)}</p> : null}
              <div className="mt-2 flex gap-2">
                <Link href={`/pharmacy/${p.slug}`}>View Pharmacy</Link>
                <a
                  href={mapProvider.getDirectionsUrl({ lat, lng }, p)}
                  target="_blank"
                  rel="noreferrer"
                >
                  Get Directions
                </a>
              </div>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
