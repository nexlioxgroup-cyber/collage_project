"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [link, setLink] = useState<string | null>(null);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const json = await res.json();
    if (!json.success) return toast.error(json.error?.message);
    setLink(json.data.resetUrl ?? null);
    toast.success("If the account exists, a reset link was created.");
  }
  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <Card className="p-6">
        <h1 className="font-serif text-3xl">Forgot password</h1>
        <form onSubmit={submit} className="mt-6 space-y-3">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Button className="w-full">Send reset link</Button>
        </form>
        {link ? (
          <p className="mt-4 text-sm">
            Development reset URL: <a className="text-brand" href={link}>{link}</a>
          </p>
        ) : null}
      </Card>
    </main>
  );
}
