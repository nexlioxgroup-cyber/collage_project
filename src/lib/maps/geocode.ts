import { env } from "@/lib/env";

export type GeoResult = {
  label: string;
  latitude: number;
  longitude: number;
};

export async function geocodeAddress(query: string): Promise<GeoResult[]> {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", query);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "6");
  url.searchParams.set("addressdetails", "1");
  const res = await fetch(url, {
    headers: { "User-Agent": env.geocoderUserAgent, Accept: "application/json" },
    next: { revalidate: 3600 },
  });
  if (!res.ok) return [];
  const data = (await res.json()) as Array<{ display_name: string; lat: string; lon: string }>;
  return data.map((row) => ({
    label: row.display_name,
    latitude: Number(row.lat),
    longitude: Number(row.lon),
  }));
}

export async function reverseGeocode(lat: number, lng: number): Promise<GeoResult | null> {
  const url = new URL("https://nominatim.openstreetmap.org/reverse");
  url.searchParams.set("lat", String(lat));
  url.searchParams.set("lon", String(lng));
  url.searchParams.set("format", "jsonv2");
  const res = await fetch(url, {
    headers: { "User-Agent": env.geocoderUserAgent, Accept: "application/json" },
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { display_name?: string };
  if (!data.display_name) return null;
  return { label: data.display_name, latitude: lat, longitude: lng };
}
