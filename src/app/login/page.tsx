"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import Link from "next/link";
import { toast } from "sonner";

function LoginForm() {
  const router = useRouter();
  useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const json = await res.json();
    setLoading(false);
    if (!json.success) return toast.error(json.error?.message ?? "Could not sign in");
    const role = json.data.user.role as string;
    router.push(role === "ADMIN" ? "/admin" : role === "CUSTOMER" ? "/dashboard" : "/pharmacy-dashboard");
    router.refresh();
  }

  return (
    <Card className="p-6">
      <h1 className="font-serif text-3xl">Sign in</h1>
      <p className="mt-1 text-sm text-muted">Customers, pharmacy owners, and admins use the same login.</p>
      <form onSubmit={submit} className="mt-6 space-y-3">
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        <Button className="w-full" disabled={loading}>
          {loading ? "Signing in…" : "Login"}
        </Button>
      </form>
      <p className="mt-4 text-sm">
        <Link href="/forgot-password" className="text-brand">
          Forgot password
        </Link>
      </p>
      <p className="mt-2 text-sm text-muted">
        New customer?{" "}
        <Link href="/register" className="text-brand">
          Create an account
        </Link>
      </p>
      <p className="mt-6 rounded-xl bg-background p-3 text-xs text-muted">
        Demo: customer@example.com / pharmacy@example.com / admin@example.com — password DevPassword123!
      </p>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <Suspense>
        <LoginForm />
      </Suspense>
    </main>
  );
}
