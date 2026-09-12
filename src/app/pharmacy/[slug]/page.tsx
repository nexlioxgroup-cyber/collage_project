import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { getOpenState } from "@/lib/hours";
import { Badge } from "@/components/ui/card";
import { PharmacyInventorySearch } from "@/features/pharmacies/inventory-search";
import { mapProvider } from "@/lib/maps/provider";
import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const pharmacy = await prisma.pharmacy.findUnique({ where: { slug: (await params).slug } });
  return { title: pharmacy?.name ?? "Pharmacy" };
}

export default async function PharmacyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const pharmacy = await prisma.pharmacy.findUnique({
    where: { slug },
    include: {
      hours: { orderBy: { weekday: "asc" } },
      inventory: { where: { disabled: false }, include: { medicine: true }, orderBy: { medicine: { name: "asc" } }, take: 80 },
      reviews: { where: { status: "PUBLISHED" }, include: { user: { select: { name: true } } }, take: 8 },
    },
  });
  if (!pharmacy || pharmacy.status !== "VERIFIED") notFound();
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-serif text-4xl">{pharmacy.name}</h1>
            <Badge>Verified pharmacy</Badge>
          </div>
          <p className="mt-2 text-muted">
            ⭐ {pharmacy.ratingAverage.toFixed(1)} ({pharmacy.ratingCount} reviews) · {getOpenState(pharmacy.hours).replace("_", " ")}
          </p>
          <p className="mt-2">
            {pharmacy.address}, {pharmacy.city}, {pharmacy.state} {pharmacy.pincode}
          </p>
          <p className="text-sm text-muted">{pharmacy.phone}</p>
        </div>
        <a
          className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white"
          href={mapProvider.getDirectionsUrl(null, pharmacy)}
          target="_blank"
          rel="noreferrer"
        >
          Get directions
        </a>
      </div>
      <p className="mt-6 max-w-3xl text-muted">{pharmacy.description}</p>
      <section className="mt-10 grid gap-8 md:grid-cols-3">
        <div className="md:col-span-2">
          <h2 className="font-serif text-2xl">Available medicines</h2>
          <PharmacyInventorySearch items={pharmacy.inventory} />
        </div>
        <aside className="space-y-6">
          <div className="rounded-2xl border border-line bg-card p-4">
            <h3 className="font-semibold">Opening hours</h3>
            <ul className="mt-3 space-y-1 text-sm">
              {pharmacy.hours.map((h) => (
                <li key={h.id} className="flex justify-between">
                  <span>{days[h.weekday]}</span>
                  <span>{h.closed ? "Closed" : `${h.openTime} – ${h.closeTime}`}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-line bg-card p-4">
            <h3 className="font-semibold">Reviews</h3>
            <ul className="mt-3 space-y-3 text-sm">
              {pharmacy.reviews.map((r) => (
                <li key={r.id}>
                  <p className="font-medium">
                    {r.user.name} · {r.rating}/5
                  </p>
                  <p className="text-muted">{r.body}</p>
                </li>
              ))}
              {pharmacy.reviews.length === 0 ? <p className="text-muted">No reviews yet.</p> : null}
            </ul>
          </div>
        </aside>
      </section>
    </main>
  );
}
