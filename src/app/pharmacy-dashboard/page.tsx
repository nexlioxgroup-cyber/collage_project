import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { pharmaciesForUser } from "@/lib/rbac";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Badge, Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { InventoryTable } from "@/features/inventory/inventory-table";
import { CsvImport } from "@/features/inventory/csv-import";
import { StaffTable } from "@/features/staff/staff-table";
import { RequestQueue } from "@/features/requests/request-queue";
import { getOpenState } from "@/lib/hours";
import { ArrowRight, Clock3, ExternalLink, MapPin, PackageCheck, Phone, Store, Users } from "lucide-react";

const STATUS_TONE: Record<string, "good" | "warn" | "muted" | "brand" | "accent"> = {
  PENDING_VERIFICATION: "warn",
  VERIFIED: "good",
  REJECTED: "muted",
  SUSPENDED: "accent",
};

export default async function PharmacyDashboard() {
  const session = await getSession();
  if (!session) redirect("/login");
  const pharmacies = await pharmaciesForUser(session);
  const pharmacy = pharmacies[0];
  if (!pharmacy) {
    return (
      <main className="container-page py-16">
        <Card className="mx-auto max-w-xl p-8 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand/10 text-brand">
            <Store className="h-7 w-7" />
          </span>
          <h1 className="mt-4 font-serif text-3xl">No pharmacy assigned</h1>
          <p className="mt-2 text-muted">Register a pharmacy to open this dashboard.</p>
          <Link href="/register/pharmacy" className="mt-5 inline-block">
            <Button>Register your pharmacy</Button>
          </Link>
        </Card>
      </main>
    );
  }

  const [inv, requests, pending, staffCount, fullPharmacy] = await Promise.all([
    prisma.pharmacyMedicine.findMany({
      where: { pharmacyId: pharmacy.id },
      include: { medicine: { include: { category: true } } },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.medicineRequest.findMany({
      where: { pharmacyId: pharmacy.id },
      include: { medicine: true, customer: { select: { name: true, phone: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.medicineRequest.count({ where: { pharmacyId: pharmacy.id, status: "PENDING" } }),
    prisma.pharmacyStaff.count({ where: { pharmacyId: pharmacy.id } }),
    prisma.pharmacy.findUnique({ where: { id: pharmacy.id }, include: { hours: true } }),
  ]);

  const inventory = inv.map((i) => ({ ...i, updatedAt: i.updatedAt.toISOString() }));
  const low = inventory.filter((i) => i.stockQuantity <= pharmacy.lowStockThreshold && i.availability !== "OUT_OF_STOCK");
  const outOfStock = inventory.filter((i) => i.availability === "OUT_OF_STOCK");
  const inStock = inventory.filter((i) => i.availability === "IN_STOCK");

  const byCategory = new Map<string, number>();
  for (const item of inventory) {
    const name = item.medicine.category?.name ?? "Uncategorized";
    byCategory.set(name, (byCategory.get(name) ?? 0) + 1);
  }
  const categoryRows = [...byCategory.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);

  const openState = fullPharmacy ? getOpenState(fullPharmacy.hours) : "CLOSED";
  const today = new Date().getDay();
  const todayHours = fullPharmacy?.hours.find((h) => h.weekday === today);

  return (
    <main>
      <section className="border-b border-line bg-gradient-to-b from-brand/8 to-transparent">
        <div className="container-page py-8 md:py-12">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={STATUS_TONE[pharmacy.status] ?? "muted"}>{pharmacy.status.replaceAll("_", " ")}</Badge>
                <Badge tone={openState === "CLOSED" ? "muted" : "good"}>
                  {openState === "CLOSING_SOON" ? "Closing soon" : openState === "OPEN" ? "Open now" : "Closed now"}
                </Badge>
              </div>
              <h1 className="mt-3 font-serif text-4xl leading-tight tracking-tight md:text-5xl">{pharmacy.name}</h1>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-muted">
                <MapPin className="h-4 w-4" /> {pharmacy.address}, {pharmacy.city} {pharmacy.pincode}
                <span className="mx-1">·</span>
                <Phone className="h-4 w-4" /> {pharmacy.phone}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {pharmacy.status === "VERIFIED" ? (
                <Link href={`/pharmacy/${pharmacy.slug}`}>
                  <Button variant="outline">
                    <ExternalLink className="h-4 w-4" /> View public listing
                  </Button>
                </Link>
              ) : (
                <span className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900">
                  Pending verification — public listing is hidden.
                </span>
              )}
              <Link href="/pharmacy-dashboard">
                <Button>
                  <PackageCheck className="h-4 w-4" /> Manage inventory
                </Button>
              </Link>
            </div>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            {[
              ["Total medicines", inventory.length],
              ["In stock", inStock.length],
              ["Low stock", low.length],
              ["Out of stock", outOfStock.length],
              ["Pending requests", pending],
              ["Staff", staffCount],
            ].map(([label, value]) => (
              <Card key={String(label)} className="p-4">
                <p className="text-xs text-muted">{label}</p>
                <p className="mt-1 text-2xl font-semibold">{value}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <div className="container-page py-8">
        <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-8">
            <section>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="font-serif text-2xl">Inventory</h2>
                  <p className="mt-1 text-sm text-muted">Add medicines, update stock, or bulk import from CSV.</p>
                </div>
              </div>
              <InventoryTable pharmacyId={pharmacy.id} items={inventory} />
              <CsvImport pharmacyId={pharmacy.id} />
            </section>

            <section>
              <h2 className="font-serif text-2xl">Requests</h2>
              <RequestQueue requests={requests} />
            </section>

            <section>
              <h2 className="font-serif text-2xl">Staff & permissions</h2>
              <StaffTable pharmacyId={pharmacy.id} />
            </section>
          </div>

          <aside className="space-y-6">
            <Card className="p-5">
              <h3 className="flex items-center gap-2 font-semibold">
                <Clock3 className="h-4 w-4 text-brand" /> Today & hours
              </h3>
              <p className="mt-2 text-sm text-muted">
                {todayHours && !todayHours.closed ? `Open ${todayHours.openTime} – ${todayHours.closeTime}` : "Closed today"}
              </p>
              <ul className="mt-3 space-y-1 text-sm">
                {(fullPharmacy?.hours ?? []).map((h) => (
                  <li key={h.id} className="flex justify-between text-muted">
                    <span>{["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][h.weekday]}</span>
                    <span>{h.closed ? "Closed" : `${h.openTime}–${h.closeTime}`}</span>
                  </li>
                ))}
              </ul>
            </Card>

            {low.length ? (
              <Card className="border-amber-200 bg-amber-50/60 p-5">
                <h3 className="font-semibold text-amber-900">Running low</h3>
                <p className="mt-1 text-sm text-amber-800">{low.length} medicines are at or below your low-stock threshold.</p>
                <ul className="mt-3 space-y-1 text-sm text-amber-900">
                  {low.slice(0, 5).map((i) => (
                    <li key={i.id} className="flex justify-between gap-2">
                      <span>{i.medicine.name}</span>
                      <span>{i.stockQuantity} left</span>
                    </li>
                  ))}
                </ul>
              </Card>
            ) : null}

            <Card className="p-5">
              <h3 className="font-semibold">Inventory by category</h3>
              <ul className="mt-3 space-y-2 text-sm">
                {categoryRows.map(([name, count]) => {
                  const pct = Math.round((count / Math.max(1, inventory.length)) * 100);
                  return (
                    <li key={name}>
                      <div className="flex justify-between text-muted">
                        <span>{name}</span>
                        <span>{count}</span>
                      </div>
                      <div className="mt-1 h-1.5 rounded-full bg-line">
                        <div className="h-1.5 rounded-full bg-brand" style={{ width: `${pct}%` }} />
                      </div>
                    </li>
                  );
                })}
                {categoryRows.length === 0 ? <p className="text-muted">No inventory yet.</p> : null}
              </ul>
            </Card>

            <Card className="p-5">
              <h3 className="flex items-center gap-2 font-semibold">
                <Users className="h-4 w-4 text-brand" /> Recent requests
              </h3>
              <ul className="mt-3 space-y-2 text-sm">
                {requests.slice(0, 4).map((r) => (
                  <li key={r.id} className="rounded-xl bg-background/60 p-3">
                    <p className="font-medium">
                      {r.medicine.name} × {r.quantity}
                    </p>
                    <p className="text-xs text-muted">
                      {r.customer.name} · {r.status}
                    </p>
                  </li>
                ))}
                {requests.length === 0 ? <p className="text-muted">No requests yet.</p> : null}
              </ul>
              <Link href="#requests" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand">
                View queue <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Card>
          </aside>
        </div>
      </div>
    </main>
  );
}
