"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";

const LocationPicker = dynamic(() => import("@/features/pharmacies/location-picker").then((m) => m.LocationPicker), { ssr: false });

export default function PharmacyRegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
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

  async function submit() {
    if (!form.confirmLocation) return toast.error("Please confirm this is your exact pharmacy location.");
    setLoading(true);
    const res = await fetch("/api/auth/register/pharmacy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        locationConfirmed: true,
        workingDays: [0, 1, 2, 3, 4, 5, 6],
      }),
    });
    const json = await res.json();
    setLoading(false);
    if (!json.success) return toast.error(json.error?.message ?? "Could not register pharmacy");
    toast.success(json.message);
    router.push("/pharmacy-dashboard");
    router.refresh();
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-serif text-4xl">Register your pharmacy</h1>
      <p className="mt-2 text-muted">Owner account, profile, then exact map location.</p>
      <Card className="mt-8 p-6">
        {step === 1 ? (
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="Owner name" value={form.ownerName} onChange={(v) => setForm({ ...form, ownerName: v })} />
            <Field label="Email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} />
            <Field label="Phone" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
            <Field label="Password" type="password" value={form.password} onChange={(v) => setForm({ ...form, password: v })} />
            <div className="md:col-span-2">
              <Button onClick={() => setStep(2)}>Continue</Button>
            </div>
          </div>
        ) : null}
        {step === 2 ? (
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="Pharmacy name" value={form.pharmacyName} onChange={(v) => setForm({ ...form, pharmacyName: v })} />
            <Field label="Pharmacy phone" value={form.pharmacyPhone} onChange={(v) => setForm({ ...form, pharmacyPhone: v })} />
            <Field label="Pharmacy email" value={form.pharmacyEmail} onChange={(v) => setForm({ ...form, pharmacyEmail: v })} />
            <Field label="City" value={form.city} onChange={(v) => setForm({ ...form, city: v })} />
            <Field label="State" value={form.state} onChange={(v) => setForm({ ...form, state: v })} />
            <Field label="PIN code" value={form.pincode} onChange={(v) => setForm({ ...form, pincode: v })} />
            <div className="md:col-span-2">
              <Label>Address</Label>
              <Textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>
            <Field label="Opening time" type="time" value={form.openingTime} onChange={(v) => setForm({ ...form, openingTime: v })} />
            <Field label="Closing time" type="time" value={form.closingTime} onChange={(v) => setForm({ ...form, closingTime: v })} />
            <Field label="License number" value={form.licenseNumber} onChange={(v) => setForm({ ...form, licenseNumber: v })} />
            <div>
              <Label>Pharmacy type</Label>
              <select
                className="h-11 w-full rounded-xl border border-line bg-white px-3"
                value={form.pharmacyType}
                onChange={(e) => setForm({ ...form, pharmacyType: e.target.value })}
              >
                <option>RETAIL</option>
                <option>HOSPITAL</option>
                <option>CHAIN</option>
                <option>CLINIC</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <Button onClick={() => setStep(3)}>Choose location</Button>
            </div>
          </div>
        ) : null}
        {step === 3 ? (
          <div className="space-y-4">
            <LocationPicker
              lat={form.latitude}
              lng={form.longitude}
              onChange={(lat, lng) => setForm({ ...form, latitude: lat, longitude: lng })}
            />
            <label className="flex items-start gap-2 text-sm">
              <input type="checkbox" checked={form.confirmLocation} onChange={(e) => setForm({ ...form, confirmLocation: e.target.checked })} />
              Is this your exact pharmacy location?
            </label>
            <Button onClick={submit} disabled={loading}>
              {loading ? "Submitting…" : "Submit for verification"}
            </Button>
          </div>
        ) : null}
      </Card>
    </main>
  );
}

function Field({ label, value, onChange, type = "text" }: { label: string; value: string; onChange: (v: string) => void; type?: string }) {
  return (
    <div>
      <Label>{label}</Label>
      <Input type={type} value={value} onChange={(e) => onChange(e.target.value)} required={type !== "time"} />
    </div>
  );
}
