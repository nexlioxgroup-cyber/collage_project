"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Clock3,
  Loader2,
  MapPin,
  ShieldCheck,
  Store,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

const LocationPicker = dynamic(() => import("@/features/pharmacies/location-picker").then((m) => m.LocationPicker), {
  ssr: false,
});

const DAYS = [
  { value: 1, label: "Mon" },
  { value: 2, label: "Tue" },
  { value: 3, label: "Wed" },
  { value: 4, label: "Thu" },
  { value: 5, label: "Fri" },
  { value: 6, label: "Sat" },
  { value: 0, label: "Sun" },
];

const STEPS = ["Owner account", "Pharmacy profile", "Exact location"];

type Form = {
  ownerName: string;
  email: string;
  phone: string;
  password: string;
  pharmacyName: string;
  description: string;
  pharmacyPhone: string;
  pharmacyEmail: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  latitude: number;
  longitude: number;
  openingTime: string;
  closingTime: string;
  licenseNumber: string;
  pharmacyType: string;
  confirmLocation: boolean;
};

export default function PharmacyRegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [workingDays, setWorkingDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [result, setResult] = useState<{ status: string; message: string; slug?: string } | null>(null);
  const [form, setForm] = useState<Form>({
    ownerName: "",
    email: "",
    phone: "",
    password: "",
    pharmacyName: "",
    description: "",
    pharmacyPhone: "",
    pharmacyEmail: "",
    address: "",
    city: "",
    state: "West Bengal",
    pincode: "",
    latitude: 23.4072,
    longitude: 88.3676,
    openingTime: "09:00",
    closingTime: "21:00",
    licenseNumber: "",
    pharmacyType: "RETAIL",
    confirmLocation: false,
  });

  function set<K extends keyof Form>(key: K, value: Form[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setFieldErrors((e) => ({ ...e, [key]: "" }));
  }

  function validateStep1() {
    const errors: Record<string, string> = {};
    if (form.ownerName.trim().length < 2) errors.ownerName = "Enter the owner's full name.";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) errors.email = "Enter a valid email.";
    if (form.phone.replace(/\D/g, "").length < 8) errors.phone = "Enter a valid phone number.";
    if (form.password.length < 8) errors.password = "Password must be at least 8 characters.";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  function validateStep2() {
    const errors: Record<string, string> = {};
    if (form.pharmacyName.trim().length < 2) errors.pharmacyName = "Enter the pharmacy name.";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.pharmacyEmail)) errors.pharmacyEmail = "Enter a valid pharmacy email.";
    if (form.pharmacyPhone.replace(/\D/g, "").length < 8) errors.pharmacyPhone = "Enter a valid pharmacy phone.";
    if (form.address.trim().length < 4) errors.address = "Enter the street address.";
    if (form.city.trim().length < 2) errors.city = "Enter the city.";
    if (form.pincode.trim().length < 4) errors.pincode = "Enter a valid PIN code.";
    if (!workingDays.length) errors.workingDays = "Select at least one working day.";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  function next() {
    if (step === 1 && !validateStep1()) return;
    if (step === 2 && !validateStep2()) return;
    setStep((s) => Math.min(3, s + 1));
  }

  async function submit() {
    setError(null);
    if (!form.confirmLocation) {
      setError("Please confirm this is your exact pharmacy location.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register/pharmacy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, locationConfirmed: true, workingDays }),
      });
      const json = await res.json();
      if (!json.success) {
        setError(json.error?.message ?? "Could not register the pharmacy.");
        return;
      }
      toast.success(json.message);
      setResult({
        status: json.data?.pharmacy?.status ?? "PENDING_VERIFICATION",
        message: json.message ?? "Submitted.",
        slug: json.data?.pharmacy?.slug,
      });
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (result) {
    const verified = result.status === "VERIFIED";
    return (
      <main className="container-page py-16">
        <Card className="mx-auto max-w-xl p-8 text-center">
          <span
            className={`mx-auto grid h-16 w-16 place-items-center rounded-2xl ${
              verified ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-800"
            }`}
          >
            {verified ? <CheckCircle2 className="h-8 w-8" /> : <Clock3 className="h-8 w-8" />}
          </span>
          <h1 className="mt-5 font-serif text-3xl">{verified ? "Pharmacy registered" : "Submitted for verification"}</h1>
          <p className="mt-2 text-muted">
            {verified
              ? "Your pharmacy is verified and live. You can now publish inventory and receive requests."
              : "Your pharmacy is pending admin review. You can still prepare your inventory from the dashboard."}
          </p>
          <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
            <Button onClick={() => router.push("/pharmacy-dashboard")}>
              Open pharmacy dashboard <ArrowRight className="h-4 w-4" />
            </Button>
            {result.slug && verified ? (
              <Button variant="outline" onClick={() => router.push(`/pharmacy/${result.slug}`)}>
                View public listing
              </Button>
            ) : null}
          </div>
        </Card>
      </main>
    );
  }

  return (
    <main className="container-page py-12 md:py-16">
      <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
        <aside className="lg:sticky lg:top-24">
          <p className="eyebrow">
            <Store className="h-3.5 w-3.5" /> For pharmacy owners
          </p>
          <h1 className="mt-3 font-serif text-4xl leading-tight tracking-tight md:text-5xl">
            Put your pharmacy on the map.
          </h1>
          <p className="mt-4 text-muted">
            Create an owner account, add your pharmacy profile, and confirm the exact location. Verification takes a
            moment, then your listing is discoverable.
          </p>
          <ul className="mt-8 space-y-4">
            {[
              { icon: MapPin, title: "Exact location", body: "Pin your store so nearby search is accurate." },
              { icon: ShieldCheck, title: "Admin verification", body: "Submit license details for review." },
              { icon: BadgeCheck, title: "Inventory control", body: "Publish prices, stock, and staff permissions." },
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
          <p className="mt-8 text-sm text-muted">
            Already registered?{" "}
            <Link href="/login" className="font-semibold text-brand">
              Sign in
            </Link>
          </p>
        </aside>

        <Card className="p-6 md:p-8">
          <ol className="flex items-center gap-2">
            {STEPS.map((label, i) => {
              const n = i + 1;
              const active = step === n;
              const done = step > n;
              return (
                <li key={label} className="flex flex-1 items-center gap-2">
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-semibold ${
                      done ? "bg-emerald-500 text-white" : active ? "bg-brand text-white" : "bg-background text-muted"
                    }`}
                  >
                    {done ? "✓" : n}
                  </span>
                  <span className={`hidden text-xs sm:block ${active ? "font-semibold text-foreground" : "text-muted"}`}>
                    {label}
                  </span>
                  {n < STEPS.length ? <span className="h-px flex-1 bg-line" /> : null}
                </li>
              );
            })}
          </ol>

          <div className="mt-8">
            {step === 1 ? (
              <div className="space-y-4">
                <h2 className="font-serif text-2xl">Owner account</h2>
                <p className="text-sm text-muted">This person will be the primary owner of the pharmacy.</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Owner name" value={form.ownerName} onChange={(v) => set("ownerName", v)} error={fieldErrors.ownerName} />
                  <Field label="Email" type="email" value={form.email} onChange={(v) => set("email", v)} error={fieldErrors.email} />
                  <Field label="Phone" value={form.phone} onChange={(v) => set("phone", v)} error={fieldErrors.phone} />
                  <Field label="Password" type="password" value={form.password} onChange={(v) => set("password", v)} error={fieldErrors.password} />
                </div>
                <div className="flex justify-end pt-2">
                  <Button onClick={next}>
                    Continue <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ) : null}

            {step === 2 ? (
              <div className="space-y-4">
                <h2 className="font-serif text-2xl">Pharmacy profile</h2>
                <p className="text-sm text-muted">Tell customers what you are and where you operate.</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Pharmacy name" value={form.pharmacyName} onChange={(v) => set("pharmacyName", v)} error={fieldErrors.pharmacyName} />
                  <Field label="Pharmacy phone" value={form.pharmacyPhone} onChange={(v) => set("pharmacyPhone", v)} error={fieldErrors.pharmacyPhone} />
                  <Field label="Pharmacy email" type="email" value={form.pharmacyEmail} onChange={(v) => set("pharmacyEmail", v)} error={fieldErrors.pharmacyEmail} />
                  <div>
                    <Label>Pharmacy type</Label>
                    <select
                      className="h-11 w-full rounded-xl border border-line bg-white px-3 text-sm"
                      value={form.pharmacyType}
                      onChange={(e) => set("pharmacyType", e.target.value)}
                    >
                      <option value="RETAIL">Retail</option>
                      <option value="HOSPITAL">Hospital</option>
                      <option value="CHAIN">Chain</option>
                      <option value="CLINIC">Clinic</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </div>
                  <Field label="City" value={form.city} onChange={(v) => set("city", v)} error={fieldErrors.city} />
                  <Field label="State" value={form.state} onChange={(v) => set("state", v)} />
                  <Field label="PIN code" value={form.pincode} onChange={(v) => set("pincode", v)} error={fieldErrors.pincode} />
                  <Field label="License number" value={form.licenseNumber} onChange={(v) => set("licenseNumber", v)} />
                </div>
                <div>
                  <Label>Address</Label>
                  <Textarea value={form.address} onChange={(e) => set("address", e.target.value)} placeholder="Street, landmark, area" />
                  {fieldErrors.address ? <p className="mt-1 text-xs text-red-600">{fieldErrors.address}</p> : null}
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Opening time" type="time" value={form.openingTime} onChange={(v) => set("openingTime", v)} />
                  <Field label="Closing time" type="time" value={form.closingTime} onChange={(v) => set("closingTime", v)} />
                </div>
                <div>
                  <Label>Working days</Label>
                  <div className="flex flex-wrap gap-2">
                    {DAYS.map((d) => {
                      const active = workingDays.includes(d.value);
                      return (
                        <button
                          key={d.value}
                          type="button"
                          onClick={() =>
                            setWorkingDays((prev) =>
                              prev.includes(d.value) ? prev.filter((x) => x !== d.value) : [...prev, d.value],
                            )
                          }
                          className={`rounded-full px-3 py-1.5 text-sm ${
                            active ? "bg-brand text-white" : "border border-line bg-white text-muted"
                          }`}
                        >
                          {d.label}
                        </button>
                      );
                    })}
                  </div>
                  {fieldErrors.workingDays ? <p className="mt-1 text-xs text-red-600">{fieldErrors.workingDays}</p> : null}
                </div>
                <div className="flex justify-between pt-2">
                  <Button variant="ghost" onClick={() => setStep(1)}>
                    <ArrowLeft className="h-4 w-4" /> Back
                  </Button>
                  <Button onClick={next}>
                    Choose location <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ) : null}

            {step === 3 ? (
              <div className="space-y-4">
                <h2 className="font-serif text-2xl">Exact location</h2>
                <p className="text-sm text-muted">
                  Drag the map or click to set the pin. Nearby search uses these coordinates, so accuracy matters.
                </p>
                <LocationPicker
                  lat={form.latitude}
                  lng={form.longitude}
                  onChange={(lat, lng) => setForm((f) => ({ ...f, latitude: lat, longitude: lng }))}
                />
                <p className="text-xs text-muted">
                  Selected: {form.latitude.toFixed(5)}, {form.longitude.toFixed(5)}
                </p>
                <label className="flex items-start gap-2 rounded-xl bg-background p-3 text-sm">
                  <input
                    type="checkbox"
                    checked={form.confirmLocation}
                    onChange={(e) => set("confirmLocation", e.target.checked)}
                    className="mt-0.5"
                  />
                  I confirm this is the exact location of the pharmacy.
                </label>

                {error ? <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}

                <div className="flex justify-between pt-2">
                  <Button variant="ghost" onClick={() => setStep(2)}>
                    <ArrowLeft className="h-4 w-4" /> Back
                  </Button>
                  <Button onClick={submit} disabled={loading}>
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Submitting…
                      </>
                    ) : (
                      <>
                        Submit for verification <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </Button>
                </div>
              </div>
            ) : null}
          </div>
        </Card>
      </div>
    </main>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  error,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  error?: string;
}) {
  return (
    <div>
      <Label>{label}</Label>
      <Input type={type} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={Boolean(error)} />
      {error ? <p className="mt-1 text-xs text-red-600">{error}</p> : null}
    </div>
  );
}
