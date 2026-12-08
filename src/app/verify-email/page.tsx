"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";

type Status = "loading" | "success" | "error" | "missing";

function VerifyInner() {
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const [status, setStatus] = useState<Status>(token ? "loading" : "missing");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/auth/verify-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });
        const json = await res.json();
        if (cancelled) return;
        if (!json.success) {
          setStatus("error");
          setMessage(json.error?.message ?? "This verification link is invalid or expired.");
          return;
        }
        setStatus("success");
        setMessage(json.message ?? "Email verified.");
      } catch {
        if (!cancelled) {
          setStatus("error");
          setMessage("We could not reach the server. Please try again.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <Card className="mx-auto max-w-lg p-8 text-center">
      {status === "loading" ? (
        <>
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-brand" />
          <h1 className="mt-4 font-serif text-2xl">Verifying your email…</h1>
          <p className="mt-2 text-sm text-muted">Hang tight, this only takes a second.</p>
        </>
      ) : null}

      {status === "success" ? (
        <>
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-8 w-8" />
          </span>
          <h1 className="mt-5 font-serif text-3xl">Email verified</h1>
          <p className="mt-2 text-muted">{message}</p>
          <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
            <Link href="/dashboard">
              <Button>Go to dashboard</Button>
            </Link>
            <Link href="/medicines">
              <Button variant="outline">Browse medicines</Button>
            </Link>
          </div>
        </>
      ) : null}

      {status === "error" ? (
        <>
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-red-100 text-red-700">
            <AlertCircle className="h-8 w-8" />
          </span>
          <h1 className="mt-5 font-serif text-3xl">Verification failed</h1>
          <p className="mt-2 text-muted">{message}</p>
          <ResendForm />
          <Link href="/login" className="mt-4 inline-block text-sm font-semibold text-brand">
            Back to sign in
          </Link>
        </>
      ) : null}

      {status === "missing" ? (
        <>
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-brand/10 text-brand">
            <Mail className="h-8 w-8" />
          </span>
          <h1 className="mt-5 font-serif text-3xl">Verify your email</h1>
          <p className="mt-2 text-muted">
            Open the verification link we created for your account, or request a new one below.
          </p>
          <ResendForm />
          <Link href="/login" className="mt-4 inline-block text-sm font-semibold text-brand">
            Back to sign in
          </Link>
        </>
      ) : null}
    </Card>
  );
}

function ResendForm() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [info, setInfo] = useState<{ message: string; link?: string } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setInfo(null);
    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const json = await res.json();
      if (!json.success) {
        setInfo({ message: json.error?.message ?? "Could not resend the link." });
        return;
      }
      setInfo({ message: json.message ?? "A new link was created.", link: json.data?.verifyUrl });
    } catch {
      setInfo({ message: "Could not reach the server." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-6 rounded-2xl bg-background p-4 text-left">
      <form onSubmit={submit} className="space-y-2">
        <Label htmlFor="verify-email">Resend verification link</Label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            id="verify-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />
          <Button type="submit" variant="outline" disabled={busy || !email}>
            {busy ? "Sending…" : "Resend"}
          </Button>
        </div>
      </form>
      {info ? (
        <div className="mt-3 text-sm">
          <p className="text-muted">{info.message}</p>
          {info.link ? (
            <Link href={info.link.replace(/^https?:\/\/[^/]+/, "")} className="mt-1 inline-block text-brand underline">
              Open verification link (development)
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <main className="container-page py-16">
      <Suspense>
        <VerifyInner />
      </Suspense>
    </main>
  );
}
