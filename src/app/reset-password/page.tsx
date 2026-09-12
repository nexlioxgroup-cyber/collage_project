"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";

function ResetForm() {
  const token = useSearchParams().get("token") ?? "";
  const [password, setPassword] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/auth/forgot-password", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });
    const json = await res.json();
    if (!json.success) return toast.error(json.error?.message);
    toast.success("Password updated. You can sign in.");
  }
  return (
    <Card className="p-6">
      <h1 className="font-serif text-3xl">Reset password</h1>
      <form onSubmit={submit} className="mt-6 space-y-3">
        <Label>New password</Label>
        <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
        <Button className="w-full">Update password</Button>
      </form>
    </Card>
  );
}

export default function ResetPage() {
  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <Suspense>
        <ResetForm />
      </Suspense>
    </main>
  );
}
