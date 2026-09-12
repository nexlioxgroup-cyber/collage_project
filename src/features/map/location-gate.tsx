"use client";

import { useLocationStore } from "@/stores/location";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";

export function LocationGate({ autoAsk }: { autoAsk?: boolean }) {
  const { permission, setPermission, setLocation, label } = useLocationStore();
  const [manual, setManual] = useState("");
  const [open, setOpen] = useState(permission === "prompt");

  async function allow() {
    if (!navigator.geolocation) {
      setPermission("denied");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation(pos.coords.latitude, pos.coords.longitude, "Current location");
        setOpen(false);
      },
      () => {
        setPermission("denied");
      },
    );
  }

  async function searchManual(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(`/api/geocode?q=${encodeURIComponent(manual)}`);
    const json = await res.json();
    const first = json.data?.results?.[0];
    if (first) {
      setLocation(first.latitude, first.longitude, first.label);
      setOpen(false);
    }
  }

  if (!open && !autoAsk) {
    return (
      <p className="text-sm text-muted">
        Searching near <strong className="text-foreground">{label}</strong>.{" "}
        <button className="underline" onClick={() => setOpen(true)}>
          Change location
        </button>
      </p>
    );
  }

  return (
    <div className="rounded-2xl border border-line bg-card p-5">
      <h2 className="font-serif text-2xl">Find pharmacies near you</h2>
      <p className="mt-2 text-sm text-muted">
        Allow location access to discover pharmacies near your current location. You can always search a city, area, PIN code, or address instead.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button onClick={allow}>Allow location</Button>
        <Button variant="outline" onClick={() => setPermission("denied")}>
          Not now
        </Button>
      </div>
      {permission === "denied" || true ? (
        <form onSubmit={searchManual} className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Input
            value={manual}
            onChange={(e) => setManual(e.target.value)}
            placeholder="Search your location manually"
            aria-label="Search location"
          />
          <Button type="submit" variant="outline">
            Search
          </Button>
        </form>
      ) : null}
    </div>
  );
}
