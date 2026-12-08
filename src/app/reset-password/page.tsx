"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense, useState } from "react";
import { ArrowLeft, CheckCircle2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";

function ResetForm() {
  const token = useSearchParams().get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) {
      toast.error("Passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const json = await res.json();
      if (!json.success) {
        toast.error(json.error?.message ?? "Could not reset the password.");
        return;
      }
      setDone(true);
      toast.success("Password updated. You can sign in.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <Card className="p-6 text-center md:p-8">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="h-7 w-7" />
        </span>
        <h1 className="mt-4 font-serif text-3xl">Password updated</h1>
        <p className="mt-2 text-sm text-muted">Your password has been changed. Sign in with the new password.</p>
        <Link href="/login" className="mt-5 inline-block">
          <Button>Go to sign in</Button>
        </Link>
      </Card>
    );
  }

  return (
    <Card className="p-6 md:p-8">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand/10 text-brand">
        <Lock className="h-6 w-6" />
      </span>
      <h1 className="mt-5 font-serif text-3xl">Reset password</h1>
      <p className="mt-1 text-sm text-muted">Choose a new password of at least 8 characters.</p>
      <form onSubmit={submit} className="mt-6 space-y-3">
        <div>
          <Label htmlFor="password">New password</Label>
          <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
        </div>
        <div>
          <Label htmlFor="confirm">Confirm new password</Label>
          <Input id="confirm" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required minLength={8} />
        </div>
        {!token ? <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">This page needs a reset token from your reset link.</p> : null}
        <Button className="w-full" disabled={busy || !token}>
          {busy ? "Updating…" : "Update password"}
        </Button>
      </form>
      <Link href="/login" className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-brand">
        <ArrowLeft className="h-4 w-4" /> Back to sign in
      </Link>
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
