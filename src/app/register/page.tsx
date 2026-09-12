"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirmPassword: "" });
  const [loading, setLoading] = useState(false);
  function set<K extends keyof typeof form>(k: K, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const json = await res.json();
    setLoading(false);
    if (!json.success) return toast.error(json.error?.message ?? "Could not register");
    toast.success("Account created");
    router.push("/dashboard");
    router.refresh();
  }
  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <Card className="p-6">
        <h1 className="font-serif text-3xl">Create customer account</h1>
        <form onSubmit={submit} className="mt-6 space-y-3">
          {(["name", "email", "phone", "password", "confirmPassword"] as const).map((k) => (
            <div key={k}>
              <Label htmlFor={k}>{k === "confirmPassword" ? "Confirm password" : k[0].toUpperCase() + k.slice(1)}</Label>
              <Input
                id={k}
                type={k.includes("password") ? "password" : k === "email" ? "email" : "text"}
                value={form[k]}
                onChange={(e) => set(k, e.target.value)}
                required
              />
            </div>
          ))}
          <Button className="w-full" disabled={loading}>
            {loading ? "Creating…" : "Sign up"}
          </Button>
        </form>
      </Card>
    </main>
  );
}
