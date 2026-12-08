"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, KeyRound, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [link, setLink] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const json = await res.json();
      if (!json.success) {
        toast.error(json.error?.message ?? "Could not create a reset link.");
        return;
      }
      setLink(json.data?.resetUrl ?? null);
      toast.success("If the account exists, a reset link was created.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="container-page py-16">
      <Card className="mx-auto max-w-md p-6 md:p-8">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand/10 text-brand">
          <KeyRound className="h-6 w-6" />
        </span>
        <h1 className="mt-5 font-serif text-3xl">Forgot password</h1>
        <p className="mt-1 text-sm text-muted">
          Enter the email on your account. In development the reset link is shown below instead of emailed.
        </p>
        <form onSubmit={submit} className="mt-6 space-y-3">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>
          <Button className="w-full" disabled={busy}>
            {busy ? "Creating link…" : "Send reset link"}
          </Button>
        </form>
        {link ? (
          <div className="mt-4 rounded-2xl bg-background p-4 text-sm">
            <p className="flex items-center gap-2 font-medium">
              <Mail className="h-4 w-4 text-brand" /> Development reset link
            </p>
            <Link href={link} className="mt-1 inline-block break-all text-brand underline">
              {link}
            </Link>
          </div>
        ) : null}
        <Link href="/login" className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-brand">
          <ArrowLeft className="h-4 w-4" /> Back to sign in
        </Link>
      </Card>
    </main>
  );
}
