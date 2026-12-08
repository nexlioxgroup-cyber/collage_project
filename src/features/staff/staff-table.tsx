"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PERMISSIONS, type Permission } from "@/lib/rbac";

type StaffMember = {
  id: string;
  staffRole: "OWNER" | "MANAGER" | "STAFF";
  permissions: string[];
  invitedAt: string;
  acceptedAt: string | null;
  user: { id: string; email: string; name: string; role: string };
};

const PERMISSION_LABELS: Record<Permission, string> = {
  VIEW_INVENTORY: "View inventory",
  EDIT_INVENTORY: "Edit inventory",
  VIEW_REQUESTS: "View requests",
  MANAGE_REQUESTS: "Manage requests",
  VIEW_ORDERS: "View orders",
  MANAGE_ORDERS: "Manage orders",
};

export function StaffTable({ pharmacyId }: { pharmacyId: string }) {
  const qc = useQueryClient();
  const [email, setEmail] = useState("");
  const [staffRole, setStaffRole] = useState<"STAFF" | "MANAGER">("STAFF");
  const [permissions, setPermissions] = useState<Permission[]>([]);

  const list = useQuery({
    queryKey: ["pharmacy-staff", pharmacyId],
    queryFn: async () => {
      const res = await fetch(`/api/pharmacy-staff?pharmacyId=${pharmacyId}`);
      const json = await res.json();
      if (!json.success) throw new Error(json.error?.message ?? "Failed to load staff");
      return json.data.staff as StaffMember[];
    },
  });

  const invite = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/pharmacy-staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pharmacyId,
          email,
          staffRole,
          permissions: staffRole === "STAFF" ? permissions : [],
        }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error?.message ?? "Invite failed");
      return json;
    },
    onSuccess: (json) => {
      toast.success(json.data?.message ?? "Staff added");
      setEmail("");
      setPermissions([]);
      qc.invalidateQueries({ queryKey: ["pharmacy-staff", pharmacyId] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/pharmacy-staff/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (!json.success) throw new Error(json.error?.message ?? "Failed to remove staff");
    },
    onSuccess: () => {
      toast.success("Staff member removed");
      qc.invalidateQueries({ queryKey: ["pharmacy-staff", pharmacyId] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const toggle = (p: Permission) =>
    setPermissions((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]));

  return (
    <div className="mt-4">
      <div className="rounded-2xl border border-line bg-card p-4">
        <p className="font-medium">Invite a team member</p>
        <div className="mt-3 grid gap-2 md:grid-cols-3">
          <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="teammate@example.com" type="email" />
          <select
            value={staffRole}
            onChange={(e) => setStaffRole(e.target.value as "STAFF" | "MANAGER")}
            className="rounded-xl border border-line bg-white px-3 py-2 text-sm"
          >
            <option value="STAFF">Staff</option>
            <option value="MANAGER">Manager</option>
          </select>
          <Button onClick={() => invite.mutate()} disabled={!email || invite.isPending}>
            {invite.isPending ? "Inviting…" : "Invite member"}
          </Button>
        </div>
        {staffRole === "STAFF" ? (
          <div className="mt-3 flex flex-wrap gap-3">
            {PERMISSIONS.map((p) => (
              <label key={p} className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={permissions.includes(p)} onChange={() => toggle(p)} />
                {PERMISSION_LABELS[p]}
              </label>
            ))}
          </div>
        ) : null}
        <p className="mt-2 text-xs text-muted">Managers get all permissions. New members may need to sign out and back in.</p>
      </div>

      <div className="mt-3 overflow-x-auto rounded-2xl border border-line bg-card">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-background text-xs uppercase text-muted">
            <tr>
              {["Member", "Email", "Role", "Permissions", ""].map((h) => (
                <th key={h} className="px-3 py-2 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(list.data ?? []).map((s) => (
              <tr key={s.id} className="border-t border-line">
                <td className="px-3 py-2 font-medium">{s.user.name}</td>
                <td className="px-3 py-2">{s.user.email}</td>
                <td className="px-3 py-2">{s.staffRole}</td>
                <td className="px-3 py-2">
                  {s.staffRole === "MANAGER" || s.staffRole === "OWNER" ? "All permissions" : s.permissions.map((p) => PERMISSION_LABELS[p as Permission]).join(", ") || "None"}
                </td>
                <td className="px-3 py-2 text-right">
                  {s.staffRole !== "OWNER" ? (
                    <Button size="sm" variant="outline" onClick={() => remove.mutate(s.id)} disabled={remove.isPending}>
                      Remove
                    </Button>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}