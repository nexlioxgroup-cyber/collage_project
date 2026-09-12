"use client";

import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function AdminVerify({
  pharmacies,
}: {
  pharmacies: Array<{ id: string; name: string; city: string; status: string }>;
}) {
  async function act(pharmacyId: string, action: "APPROVE" | "REJECT" | "SUSPEND" | "REACTIVATE") {
    const res = await fetch("/api/admin/pharmacies", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pharmacyId, action }),
    });
    const json = await res.json();
    if (!json.success) return toast.error(json.error?.message);
    toast.success(`Pharmacy ${action.toLowerCase()}d`);
    location.reload();
  }
  const groups = ["PENDING_VERIFICATION", "VERIFIED", "REJECTED", "SUSPENDED"] as const;
  return (
    <div className="mt-4 grid gap-4 md:grid-cols-2">
      {groups.map((status) => (
        <div key={status} className="rounded-2xl border border-line bg-card p-4">
          <h3 className="font-semibold">{status.replaceAll("_", " ")}</h3>
          <ul className="mt-3 space-y-3">
            {pharmacies
              .filter((p) => p.status === status)
              .map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-2 text-sm">
                  <div>
                    <p className="font-medium">{p.name}</p>
                    <p className="text-muted">{p.city}</p>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {status === "PENDING_VERIFICATION" ? (
                      <>
                        <Button size="sm" onClick={() => act(p.id, "APPROVE")}>
                          Approve
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => act(p.id, "REJECT")}>
                          Reject
                        </Button>
                      </>
                    ) : null}
                    {status === "VERIFIED" ? (
                      <Button size="sm" variant="outline" onClick={() => act(p.id, "SUSPEND")}>
                        Suspend
                      </Button>
                    ) : null}
                    {status === "SUSPENDED" || status === "REJECTED" ? (
                      <Button size="sm" onClick={() => act(p.id, "REACTIVATE")}>
                        Reactivate
                      </Button>
                    ) : null}
                  </div>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
