"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Eye,
  EyeOff,
  HeartPulse,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

type FormState = {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
};

const initial: FormState = { name: "", email: "", phone: "", password: "", confirmPassword: "" };

function strengthOf(password: string) {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return Math.min(score, 5);
}

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(initial);
  const [show, setShow] = useState(false);
  const [terms, setTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{ verifyUrl?: string; email: string } | null>(null);

  const strength = useMemo(() => strengthOf(form.password), [form.password]);

  function set<K extends keyof FormState>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
    setFieldErrors((e) => ({ ...e, [key]: "" }));
  }

  function validate() {
    const errors: Record<string, string> = {};
    if (form.name.trim().length < 2) errors.name = "Enter your full name.";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) errors.email = "Enter a valid email address.";
    if (form.phone.replace(/\D/g, "").length < 8) errors.phone = "Enter a valid phone number.";
    if (form.password.length < 8) errors.password = "Use at least 8 characters.";
    if (form.password !== form.confirmPassword) errors.confirmPassword = "Passwords do not match.";
    if (!terms) errors.terms = "Please accept the information disclaimer.";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!json.success) {
        setError(json.error?.message ?? "Could not create your account.");
        const details = json.error?.details?.fieldErrors as Record<string, string[]> | undefined;
        if (details) {
          setFieldErrors(
            Object.fromEntries(Object.entries(details).map(([k, v]) => [k, v?.[0] ?? "Invalid value"])),
          );
        }
        return;
      }
      setResult({ verifyUrl: json.data?.devVerifyUrl ?? json.data?.verifyUrl, email: json.data?.email ?? form.email });
      toast.success("Account created");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (result) {
    return (
      <main className="container-page py-16">
        <Card className="mx-auto max-w-xl p-8 text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-8 w-8" />
          </span>
          <h1 className="mt-5 font-serif text-3xl">Account created</h1>
          <p className="mt-2 text-muted">
            We created your customer account for <strong className="text-foreground">{result.email}</strong>. You can
            start browsing immediately.
          </p>
          <div className="mt-6 rounded-2xl bg-background p-4 text-left text-sm text-muted">
            <p className="flex items-center gap-2 font-medium text-foreground">
              <Mail className="h-4 w-4 text-brand" /> Verify your email
            </p>
            <p className="mt-1">
              In production a verification link would be emailed to you. In development, use the link below.
            </p>
            {result.verifyUrl ? (
              <Link href={result.verifyUrl.replace(/^https?:\/\/[^/]+/, "")} className="mt-2 inline-block text-brand underline">
                Verify my email now
              </Link>
            ) : null}
          </div>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Button onClick={() => router.push("/dashboard")}>
              Go to dashboard <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="outline" onClick={() => router.push("/medicines")}>
              Browse medicines
            </Button>
          </div>
        </Card>
      </main>
    );
  }

  return (
    <main className="container-page py-12 md:py-16">
      <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-start">
        <section className="lg:sticky lg:top-24">
          <p className="eyebrow">
            <HeartPulse className="h-3.5 w-3.5" /> Customer account
          </p>
          <h1 className="mt-3 font-serif text-4xl leading-tight tracking-tight md:text-5xl">
            Create your free MediFind account
          </h1>
          <p className="mt-4 max-w-lg text-muted">
            Save favourite pharmacies, send medicine requests, and keep track of availability. Browsing stays free — an
            account just makes it more useful.
          </p>
          <ul className="mt-8 space-y-4">
            {[
              { icon: BadgeCheck, title: "Verified pharmacy network", body: "Every listing is reviewed before it appears." },
              { icon: ShieldCheck, title: "Request & reserve", body: "Tell a pharmacy what you need before you travel." },
              { icon: UserRound, title: "Your saved list", body: "Keep favourite medicines and pharmacies in one place." },
            ].map((f) => (
              <li key={f.title} className="flex gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand">
                  <f.icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-medium">{f.title}</p>
                  <p className="text-sm text-muted">{f.body}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-8 rounded-2xl border border-line bg-card p-4 text-sm">
            <p className="font-medium">Own a pharmacy instead?</p>
            <p className="mt-1 text-muted">Create an owner account with a full pharmacy profile and verification.</p>
            <Link href="/register/pharmacy" className="mt-2 inline-flex items-center gap-1 font-semibold text-brand">
              Register your pharmacy <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        <Card className="p-6 md:p-8">
          <h2 className="font-serif text-2xl">Sign up</h2>
          <p className="mt-1 text-sm text-muted">It takes less than a minute.</p>

          <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
            <div>
              <Label htmlFor="name">Full name</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="Aisha Rahman"
                autoComplete="name"
                aria-invalid={Boolean(fieldErrors.name)}
              />
              {fieldErrors.name ? <p className="mt-1 text-xs text-red-600">{fieldErrors.name}</p> : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={(e) => set("email", e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  aria-invalid={Boolean(fieldErrors.email)}
                />
                {fieldErrors.email ? <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p> : null}
              </div>
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={form.phone}
                  onChange={(e) => set("phone", e.target.value)}
                  placeholder="+91 98300 00000"
                  autoComplete="tel"
                  aria-invalid={Boolean(fieldErrors.phone)}
                />
                {fieldErrors.phone ? <p className="mt-1 text-xs text-red-600">{fieldErrors.phone}</p> : null}
              </div>
            </div>

            <div>
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={show ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => set("password", e.target.value)}
                  placeholder="At least 8 characters"
                  autoComplete="new-password"
                  className="pr-11"
                  aria-invalid={Boolean(fieldErrors.password)}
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
              <div className="mt-2 flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((i) => (
                  <span
                    key={i}
                    className={`h-1.5 flex-1 rounded-full ${
                      form.password && i <= strength
                        ? strength <= 2
                          ? "bg-red-400"
                          : strength === 3
                            ? "bg-amber-400"
                            : "bg-emerald-500"
                        : "bg-line"
                    }`}
                  />
                ))}
              </div>
              {fieldErrors.password ? <p className="mt-1 text-xs text-red-600">{fieldErrors.password}</p> : null}
            </div>

            <div>
              <Label htmlFor="confirmPassword">Confirm password</Label>
              <Input
                id="confirmPassword"
                type={show ? "text" : "password"}
                value={form.confirmPassword}
                onChange={(e) => set("confirmPassword", e.target.value)}
                placeholder="Repeat your password"
                autoComplete="new-password"
                aria-invalid={Boolean(fieldErrors.confirmPassword)}
              />
              {fieldErrors.confirmPassword ? (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.confirmPassword}</p>
              ) : null}
            </div>

            <label className="flex items-start gap-2 text-sm text-muted">
              <input
                type="checkbox"
                checked={terms}
                onChange={(e) => setTerms(e.target.checked)}
                className="mt-1"
              />
              <span>
                I understand MediFind provides pharmacy and price information only, not medical advice.
              </span>
            </label>
            {fieldErrors.terms ? <p className="text-xs text-red-600">{fieldErrors.terms}</p> : null}

            {error ? <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}

            <Button className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Creating account…
                </>
              ) : (
                <>
                  Create account <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>

            <p className="flex items-center justify-center gap-1.5 text-xs text-muted">
              <Lock className="h-3.5 w-3.5" /> Passwords are hashed with bcrypt; sessions use httpOnly cookies.
            </p>
          </form>

          <p className="mt-4 text-center text-sm text-muted">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-brand">
              Sign in
            </Link>
          </p>
        </Card>
      </div>
    </main>
  );
}
