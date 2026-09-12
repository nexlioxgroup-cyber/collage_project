"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

type LocState = {
  lat: number | null;
  lng: number | null;
  label: string;
  radiusKm: number;
  permission: "prompt" | "granted" | "denied";
  setLocation: (lat: number, lng: number, label?: string) => void;
  setRadius: (radiusKm: number) => void;
  setPermission: (permission: LocState["permission"]) => void;
};

export const useLocationStore = create<LocState>()(
  persist(
    (set) => ({
      lat: 23.4072,
      lng: 88.3676,
      label: "Nabadwip (demo default)",
      radiusKm: 5,
      permission: "prompt",
      setLocation: (lat, lng, label) => set({ lat, lng, label: label ?? "Selected location", permission: "granted" }),
      setRadius: (radiusKm) => set({ radiusKm }),
      setPermission: (permission) => set({ permission }),
    }),
    { name: "medifind-location" },
  ),
);
