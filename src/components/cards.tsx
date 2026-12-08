import Link from "next/link";
import { MapPin, Pill, Star, Store } from "lucide-react";
import { Badge } from "@/components/ui/card";

export type MedicineCardData = {
  slug: string;
  name: string;
  genericName: string;
  strength?: string | null;
  dosageForm: string;
  manufacturerName?: string | null;
  prescriptionRequired?: boolean;
  categoryName?: string | null;
};

export function MedicineCard({ medicine }: { medicine: MedicineCardData }) {
  return (
    <Link
      href={`/medicine/${medicine.slug}`}
      className="card-hover group flex h-full flex-col rounded-2xl border border-line bg-card p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-brand/15 to-brand/5 text-brand">
          <Pill className="h-5 w-5" />
        </span>
        {medicine.prescriptionRequired ? (
          <Badge tone="warn">Rx required</Badge>
        ) : (
          <Badge tone="good">OTC</Badge>
        )}
      </div>
      <div className="mt-4 flex-1">
        <h3 className="font-semibold leading-snug transition group-hover:text-brand">{medicine.name}</h3>
        <p className="mt-1 text-sm text-muted">
          {medicine.genericName}
          {medicine.strength ? ` · ${medicine.strength}` : ""}
        </p>
        <p className="mt-0.5 text-xs text-muted">
          {medicine.dosageForm}
          {medicine.manufacturerName ? ` · ${medicine.manufacturerName}` : ""}
        </p>
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
        <span className="text-xs text-muted">{medicine.categoryName ?? "Uncategorized"}</span>
        <span className="text-xs font-semibold text-brand group-hover:underline">Compare prices</span>
      </div>
    </Link>
  );
}

export type PharmacyCardData = {
  slug: string;
  name: string;
  city: string;
  address: string;
  ratingAverage: number;
  ratingCount: number;
  openState?: string;
  inventoryCount?: number;
  verified?: boolean;
  distanceKm?: number;
};

const openLabel: Record<string, { label: string; tone: "good" | "warn" | "muted" }> = {
  OPEN: { label: "Open now", tone: "good" },
  CLOSING_SOON: { label: "Closing soon", tone: "warn" },
  CLOSED: { label: "Closed", tone: "muted" },
};

export function PharmacyCard({ pharmacy }: { pharmacy: PharmacyCardData }) {
  const open = pharmacy.openState ? openLabel[pharmacy.openState] : undefined;
  return (
    <Link
      href={`/pharmacy/${pharmacy.slug}`}
      className="card-hover group flex h-full flex-col rounded-2xl border border-line bg-card p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-accent/15 to-accent/5 text-accent">
          <Store className="h-5 w-5" />
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
          <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
          {pharmacy.ratingAverage.toFixed(1)}
        </span>
      </div>
      <div className="mt-4 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold leading-snug transition group-hover:text-brand">{pharmacy.name}</h3>
          {pharmacy.verified ? <Badge>Verified</Badge> : null}
        </div>
        <p className="mt-1 flex items-start gap-1 text-sm text-muted">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {pharmacy.address}, {pharmacy.city}
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {open ? <Badge tone={open.tone}>{open.label}</Badge> : null}
          <Badge tone="muted">{pharmacy.ratingCount} reviews</Badge>
          {typeof pharmacy.inventoryCount === "number" ? (
            <Badge tone="muted">{pharmacy.inventoryCount} medicines</Badge>
          ) : null}
          {typeof pharmacy.distanceKm === "number" ? (
            <Badge tone="brand">{pharmacy.distanceKm.toFixed(1)} km</Badge>
          ) : null}
        </div>
      </div>
      <div className="mt-4 border-t border-line pt-3 text-xs font-semibold text-brand group-hover:underline">
        View pharmacy
      </div>
    </Link>
  );
}
