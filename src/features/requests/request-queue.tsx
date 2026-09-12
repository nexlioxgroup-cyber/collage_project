"use client";

import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function RequestQueue({
  requests,
}: {
  requests: Array<{
    id: string;
    quantity: number;
    status: string;
    note: string | null;
    medicine: { name: string };
    customer: { name: string; phone: string | null };
  }>;
}) {
  async function act(id: string, status: "ACCEPTED" | "REJECTED") {
    const res = await fetch(`/api/medicine-requests/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const json = await res.json();
    if (!json.success) return toast.error(json.error?.message);
    toast.success(status === "ACCEPTED" ? "Marked available" : "Rejected");
    location.reload();
  }
  return (
    <ul className="mt-4 space-y-3">
      {requests.map((r) => (
        <li key={r.id} className="rounded-2xl border border-line bg-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-medium">
                {r.medicine.name} × {r.quantity}
              </p>
              <p className="text-sm text-muted">
                {r.customer.name} {r.customer.phone ? `· ${r.customer.phone}` : ""} · {r.status}
              </p>
              {r.note ? <p className="text-sm">{r.note}</p> : null}
            </div>
            {r.status === "PENDING" ? (
              <div className="flex gap-2">
                <Button size="sm" onClick={() => act(r.id, "ACCEPTED")}>
                  Accept
                </Button>
                <Button size="sm" variant="outline" onClick={() => act(r.id, "REJECTED")}>
                  Reject
                </Button>
              </div>
            ) : null}
          </div>
        </li>
      ))}
      {requests.length === 0 ? <p className="text-sm text-muted">No requests yet.</p> : null}
    </ul>
  );
}
