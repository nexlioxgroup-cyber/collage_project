import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { pharmaciesForUser } from "@/lib/rbac";
import { redirect } from "next/navigation";
import { Card } from "@/components/ui/card";
import { InventoryTable } from "@/features/inventory/inventory-table";
import { RequestQueue } from "@/features/requests/request-queue";
import Link from "next/link";

export default async function PharmacyDashboard() {
  const session = await getSession();
  if (!session) redirect("/login");
  const pharmacies = await pharmaciesForUser(session);
  const pharmacy = pharmacies[0];
  if (!pharmacy) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="font-serif text-3xl">No pharmacy assigned</h1>
        <p className="mt-2 text-muted">Register a pharmacy to open this dashboard.</p>
        <Link href="/register/pharmacy" className="mt-4 inline-block text-brand">
          Register Your Pharmacy
        </Link>
      </main>
    );
  }
  const [inv, requests, pending] = await Promise.all([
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
  ]);
  const inventory = inv.map((i) => ({ ...i, updatedAt: i.updatedAt.toISOString() }));
  const low = inventory.filter((i) => i.stockQuantity <= pharmacy.lowStockThreshold && i.availability !== "OUT_OF_STOCK");
  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <p className="text-sm text-muted">{pharmacy.status.replace("_", " ")}</p>
      <h1 className="font-serif text-4xl">{pharmacy.name}</h1>
      <nav className="mt-4 flex flex-wrap gap-2 text-sm">
        {["Overview", "Inventory", "Requests", "Orders", "Analytics", "Pharmacy Profile", "Settings"].map((n) => (
          <span key={n} className="rounded-full bg-white px-3 py-1">
            {n}
          </span>
        ))}
      </nav>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        {[
          ["Total medicines", inventory.length],
          ["In stock", inventory.filter((i) => i.availability === "IN_STOCK").length],
          ["Low stock", low.length],
          ["Out of stock", inventory.filter((i) => i.availability === "OUT_OF_STOCK").length],
          ["Pending requests", pending],
          ["Today's requests", requests.filter((r) => r.createdAt.toDateString() === new Date().toDateString()).length],
        ].map(([l, v]) => (
          <Card key={String(l)} className="p-4">
            <p className="text-xs text-muted">{l}</p>
            <p className="text-2xl font-semibold">{v}</p>
          </Card>
        ))}
      </div>
      {low.length ? (
        <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">{low.length} medicines are running low.</p>
      ) : null}
      <section className="mt-10">
        <h2 className="font-serif text-2xl">Inventory</h2>
        <InventoryTable pharmacyId={pharmacy.id} items={inventory} />
      </section>
      <section className="mt-10">
        <h2 className="font-serif text-2xl">Requests</h2>
        <RequestQueue requests={requests} />
      </section>
    </main>
  );
}
