"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { toast } from "sonner";

export function ClientChangePassword() {
  const [currentPassword, setCurrent] = useState("");
  const [newPassword, setNew] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/auth/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const json = await res.json();
    if (!json.success) return toast.error(json.error?.message);
    toast.success("Password updated");
  }
  return (
    <form onSubmit={submit} className="mt-4 grid max-w-md gap-2">
      <Label>Change password</Label>
      <Input type="password" placeholder="Current password" value={currentPassword} onChange={(e) => setCurrent(e.target.value)} />
      <Input type="password" placeholder="New password" value={newPassword} onChange={(e) => setNew(e.target.value)} />
      <Button type="submit" variant="outline">
        Update password
      </Button>
    </form>
  );
}
