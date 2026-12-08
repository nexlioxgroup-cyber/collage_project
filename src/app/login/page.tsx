"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowRight, Eye, EyeOff, HeartPulse, KeyRound, Loader2, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

const DEMO = [
  { role: "Customer", email: "customer@example.com" },
  { role: "Pharmacy owner", email: "pharmacy@example.com" },
  { role: "Admin", email: "admin@example.com" },
];

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!json.success) {
        setError(json.error?.message ?? "Could not sign in.");
        return;
      }
      toast.success("Signed in");
      const role = json.data.user.role as string;
      const roleHome = role === "ADMIN" ? "/admin" : role === "CUSTOMER" ? "/dashboard" : "/pharmacy-dashboard";
      const next = params.get("next");
      router.push(next && next.startsWith("/") ? next : roleHome);
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center">
      <section className="hidden lg:block">
        <p className="eyebrow">
          <HeartPulse className="h-3.5 w-3.5" /> Welcome back
        </p>
        <h1 className="mt-3 font-serif text-4xl leading-tight tracking-tight md:text-5xl">
          One account for customers, pharmacies, and admins.
        </h1>
        <p className="mt-4 max-w-lg text-muted">
          Sign in to manage requests, update inventory, or review pharmacy verifications. Everything is role-aware and
          secured with httpOnly sessions.
        </p>
        <ul className="mt-8 space-y-3 text-sm">
          {[
            { icon: ShieldCheck, text: "Passwords hashed with bcrypt (cost 12)" },
            { icon: KeyRound, text: "JWT session in a httpOnly cookie" },
            { icon: Sparkles, text: "Separate dashboards per role" },
          ].map((r) => (
            <li key={r.text} className="flex items-center gap-2 text-muted">
              <r.icon className="h-4 w-4 text-brand" /> {r.text}
            </li>
          ))}
        </ul>
        <div className="mt-8 rounded-2xl border border-line bg-card p-4">
          <p className="text-sm font-semibold">Demo accounts</p>
          <p className="mt-1 text-xs text-muted">Password for all development users: DevPassword123!</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {DEMO.map((d) => (
              <Button
                key={d.email}
                size="sm"
                variant="soft"
                type="button"
                onClick={() => {
                  setEmail(d.email);
                  setPassword("DevPassword123!");
                }}
              >
                {d.role}
              </Button>
            ))}
          </div>
        </div>
      </section>

      <Card className="p-6 md:p-8">
        <h2 className="font-serif text-3xl">Sign in</h2>
        <p className="mt-1 text-sm text-muted">Customers, pharmacy owners, and admins use the same login.</p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Input
                id="password"
                type={show ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Your password"
                autoComplete="current-password"
                className="pr-11"
                required
              />
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground"
                aria-label={show ? "Hide password" : "Show password"}
              >
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error ? <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}

          <Button className="w-full" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Signing in…
              </>
            ) : (
              <>
                Sign in <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </form>

        <div className="mt-4 flex items-center justify-between text-sm">
          <Link href="/forgot-password" className="text-brand">
            Forgot password?
          </Link>
          <Link href="/register" className="text-brand">
            Create account
          </Link>
        </div>

        <div className="mt-6 rounded-2xl bg-background p-4 text-sm text-muted lg:hidden">
          <p className="font-medium text-foreground">Demo accounts</p>
          <p className="mt-1 text-xs">Password: DevPassword123!</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {DEMO.map((d) => (
              <Button
                key={d.email}
                size="sm"
                variant="soft"
                type="button"
                onClick={() => {
                  setEmail(d.email);
                  setPassword("DevPassword123!");
                }}
              >
                {d.role}
              </Button>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}

export default function LoginPage() {
  return (
    <main className="container-page py-12 md:py-16">
      <Suspense>
        <LoginForm />
      </Suspense>
    </main>
  );
}
