"use client";

import { MapContainer, Marker, TileLayer, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { mapProvider } from "@/lib/maps/provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";

const icon = new L.DivIcon({
  html: `<div style="width:28px;height:28px;border-radius:999px;background:#0f6e64;color:white;display:grid;place-items:center">📍</div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 28],
});

function DragMarker({ lat, lng, onChange }: { lat: number; lng: number; onChange: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onChange(e.latlng.lat, e.latlng.lng);
    },
  });
  return (
    <Marker
      position={[lat, lng]}
      icon={icon}
      draggable
      eventHandlers={{
        dragend: (e) => {
          const p = e.target.getLatLng();
          onChange(p.lat, p.lng);
        },
      }}
    />
  );
}

export function LocationPicker({ lat, lng, onChange }: { lat: number; lng: number; onChange: (lat: number, lng: number) => void }) {
  const [q, setQ] = useState("");
  async function search(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(`/api/geocode?q=${encodeURIComponent(q)}`);
    const json = await res.json();
    const first = json.data?.results?.[0];
    if (first) onChange(first.latitude, first.longitude);
  }
  function current() {
    navigator.geolocation?.getCurrentPosition((pos) => onChange(pos.coords.latitude, pos.coords.longitude));
  }
  return (
    <div>
      <form onSubmit={search} className="mb-3 flex gap-2">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search address" />
        <Button type="submit" variant="outline">
          Search
        </Button>
        <Button type="button" variant="ghost" onClick={current}>
          Use current location
        </Button>
      </form>
      <div className="h-80 overflow-hidden rounded-2xl border border-line">
        <MapContainer center={[lat, lng]} zoom={16} className="h-full w-full">
          <TileLayer url={mapProvider.tileUrl} attribution={mapProvider.attribution} />
          <DragMarker lat={lat} lng={lng} onChange={onChange} />
        </MapContainer>
      </div>
      <p className="mt-2 text-xs text-muted">
        {lat.toFixed(5)}, {lng.toFixed(5)} — drag the marker or click the map.
      </p>
    </div>
  );
}
