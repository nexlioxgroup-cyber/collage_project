"use client";

import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import type { FreshnessConfig } from "@/lib/freshness";

export function AdminSettings({ freshness }: { freshness: FreshnessConfig }) {
  const [freshHours, setFreshHours] = useState(String(freshness.freshHours));
  const [warningHours, setWarningHours] = useState(String(freshness.warningHours));

  const save = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          freshness: { freshHours: Number(freshHours), warningHours: Number(warningHours) },
        }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error?.message ?? "Failed to save settings");
      return json.data.freshness as FreshnessConfig;
    },
    onSuccess: () => toast.success("Settings saved"),
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="mt-4 rounded-2xl border border-line bg-card p-4">
      <p className="font-medium">Price freshness thresholds</p>
      <p className="mt-1 text-sm text-muted">After these hours, a listed price is flagged as “warning” then “stale”.</p>
      <div className="mt-3 grid max-w-md gap-2 sm:grid-cols-2">
        <div>
          <Label htmlFor="freshHours">Fresh (hours)</Label>
          <Input id="freshHours" type="number" min={1} max={720} value={freshHours} onChange={(e) => setFreshHours(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="warningHours">Stale after (hours)</Label>
          <Input id="warningHours" type="number" min={1} max={720} value={warningHours} onChange={(e) => setWarningHours(e.target.value)} />
        </div>
      </div>
      <Button className="mt-3" size="sm" onClick={() => save.mutate()} disabled={save.isPending}>
        {save.isPending ? "Saving…" : "Save settings"}
      </Button>
    </div>
  );
}