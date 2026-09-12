import { calculateDistance } from "@/lib/geo";

export type MapPharmacy = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
};

export interface MapProvider {
  id: string;
  tileUrl: string;
  attribution: string;
  getDirectionsUrl(from: { lat: number; lng: number } | null, to: MapPharmacy): string;
}

export const osmLeafletProvider: MapProvider = {
  id: "osm-leaflet",
  tileUrl: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  getDirectionsUrl(from, to) {
    const dest = `${to.latitude},${to.longitude}`;
    if (!from) {
      return `https://www.google.com/maps/dir/?api=1&destination=${dest}`;
    }
    return `https://www.google.com/maps/dir/?api=1&origin=${from.lat},${from.lng}&destination=${dest}`;
  },
};

export const mapProvider: MapProvider = osmLeafletProvider;

export { calculateDistance };
