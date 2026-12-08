import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getOpenState } from "@/lib/hours";
import { Badge, Card } from "@/components/ui/card";
import { PharmacyCard } from "@/components/cards";
import { Button } from "@/components/ui/button";
import { PharmacyInventorySearch } from "@/features/pharmacies/inventory-search";
import { mapProvider } from "@/lib/maps/provider";
import { getNearbyPharmacies } from "@/modules/pharmacies/service";
import { Clock3, Mail, MapPin, Navigation, Phone, ShieldCheck, Star, Store } from "lucide-react";
import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const pharmacy = await prisma.pharmacy.findUnique({ where: { slug: (await params).slug } });
  return { title: pharmacy?.name ?? "Pharmacy" };
}

const OPEN_LABEL: Record<string, { label: string; tone: "good" | "warn" | "muted" }> = {
  OPEN: { label: "Open now", tone: "good" },
  CLOSING_SOON: { label: "Closing soon", tone: "warn" },
  CLOSED: { label: "Closed now", tone: "muted" },
};

export default async function PharmacyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const pharmacy = await prisma.pharmacy.findUnique({
    where: { slug },
    include: {
      hours: { orderBy: { weekday: "asc" } },
      inventory: { where: { disabled: false }, include: { medicine: true }, orderBy: { medicine: { name: "asc" } }, take: 120 },
      reviews: { where: { status: "PUBLISHED" }, include: { user: { select: { name: true } } }, take: 8 },
    },
  });
  if (!pharmacy || pharmacy.status !== "VERIFIED") notFound();

  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const openState = getOpenState(pharmacy.hours);
  const open = OPEN_LABEL[openState];

  const nearby = await getNearbyPharmacies({
    lat: pharmacy.latitude,
    lng: pharmacy.longitude,
    radiusKm: 10,
    verifiedOnly: true,
  });
  const others = nearby.filter((p) => p.id !== pharmacy.id).slice(0, 4);

  const inStock = pharmacy.inventory.filter((i) => i.availability !== "OUT_OF_STOCK").length;
  const today = new Date().getDay();
  const todayHours = pharmacy.hours.find((h) => h.weekday === today);
  const directions = mapProvider.getDirectionsUrl(null, pharmacy);

  return (
    <main>
      <section className="border-b border-line bg-gradient-to-b from-brand/8 to-transparent">
        <div className="container-page py-10 md:py-14">
          <nav className="flex items-center gap-2 text-sm text-muted">
            <Link href="/" className="hover:text-foreground">
              Home
            </Link>
            <span>/</span>
            <Link href="/pharmacies" className="hover:text-foreground">
              Pharmacies
            </Link>
            <span>/</span>
            <span className="text-foreground">{pharmacy.name}</span>
          </nav>

          <div className="mt-6 grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-start">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="brand">Verified pharmacy</Badge>
                <Badge tone="muted">{pharmacy.type.replace("_", " ")}</Badge>
                <Badge tone={open.tone}>{open.label}</Badge>
              </div>
              <h1 className="mt-4 font-serif text-4xl leading-tight tracking-tight md:text-5xl">{pharmacy.name}</h1>
              <p className="mt-3 flex items-center gap-1.5 text-muted">
                <MapPin className="h-4 w-4" />
                {pharmacy.address}, {pharmacy.city}, {pharmacy.state} {pharmacy.pincode}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
                <span className="inline-flex items-center gap-1 font-semibold">
                  <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                  {pharmacy.ratingAverage.toFixed(1)}
                  <span className="font-normal text-muted">({pharmacy.ratingCount} reviews)</span>
                </span>
                <a className="inline-flex items-center gap-1 text-muted hover:text-foreground" href={`tel:${pharmacy.phone}`}>
                  <Phone className="h-4 w-4" /> {pharmacy.phone}
                </a>
                <a className="inline-flex items-center gap-1 text-muted hover:text-foreground" href={`mailto:${pharmacy.email}`}>
                  <Mail className="h-4 w-4" /> Email
                </a>
              </div>

              <p className="mt-5 max-w-2xl text-muted">{pharmacy.description}</p>

              <div className="mt-6 flex flex-wrap gap-2">
                <a href={directions} target="_blank" rel="noreferrer">
                  <Button>
                    <Navigation className="h-4 w-4" /> Get directions
                  </Button>
                </a>
                <Link href="/map">
                  <Button variant="outline">
                    <MapPin className="h-4 w-4" /> Explore on map
                  </Button>
                </Link>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <Card className="p-4">
                  <p className="text-xs text-muted">Medicines listed</p>
                  <p className="mt-1 text-2xl font-semibold">{pharmacy.inventory.length}</p>
                </Card>
                <Card className="p-4">
                  <p className="text-xs text-muted">In stock</p>
                  <p className="mt-1 text-2xl font-semibold">{inStock}</p>
                </Card>
                <Card className="p-4">
                  <p className="text-xs text-muted">Today</p>
                  <p className="mt-1 text-lg font-semibold">
                    {todayHours && !todayHours.closed ? `${todayHours.openTime}–${todayHours.closeTime}` : "Closed"}
                  </p>
                </Card>
              </div>
            </div>

            <Card className="overflow-hidden">
              <div className="hero-glow p-6 text-white">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10">
                  <Store className="h-6 w-6" />
                </span>
                <h2 className="mt-4 font-serif text-2xl">Visit {pharmacy.city}</h2>
                <p className="mt-1 text-sm text-white/70">Exact location is confirmed by the owner.</p>
                <a
                  href={directions}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-brand-dark transition hover:bg-white/90"
                >
                  <Navigation className="h-4 w-4" /> Open directions
                </a>
              </div>
              <div className="p-5">
                <h3 className="flex items-center gap-2 font-semibold">
                  <Clock3 className="h-4 w-4 text-brand" /> Opening hours
                </h3>
                <ul className="mt-3 space-y-1.5 text-sm">
                  {pharmacy.hours.map((h) => (
                    <li
                      key={h.id}
                      className={`flex justify-between rounded-lg px-2 py-1 ${h.weekday === today ? "bg-brand/10 font-medium" : ""}`}
                    >
                      <span>{days[h.weekday]}</span>
                      <span className={h.closed ? "text-muted" : ""}>{h.closed ? "Closed" : `${h.openTime} – ${h.closeTime}`}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Card>
          </div>
        </div>
      </section>

      <div className="container-page py-10 md:py-14">
        <section className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
          <div>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl">Available medicines</h2>
                <p className="mt-1 text-sm text-muted">Search this pharmacy&apos;s catalog, then check price and stock freshness.</p>
              </div>
            </div>
            <PharmacyInventorySearch items={pharmacy.inventory} />
          </div>

          <aside className="space-y-6">
            <Card className="p-5">
              <h3 className="flex items-center gap-2 font-semibold">
                <ShieldCheck className="h-4 w-4 text-brand" /> Verification
              </h3>
              <p className="mt-2 text-sm text-muted">
                This pharmacy is marked verified by the MediFind admin team. License: {pharmacy.licenseNumber ?? "on file"}.
              </p>
              <ul className="mt-3 space-y-1.5 text-sm text-muted">
                <li>✓ Owner-confirmed exact location</li>
                <li>✓ Reviewed by admin</li>
                <li>✓ Prices update with freshness labels</li>
              </ul>
            </Card>

            <Card className="p-5">
              <h3 className="font-semibold">Reviews</h3>
              <ul className="mt-3 space-y-3 text-sm">
                {pharmacy.reviews.map((r) => (
                  <li key={r.id} className="rounded-xl bg-background/60 p-3">
                    <div className="flex items-center justify-between">
                      <p className="font-medium">{r.user.name}</p>
                      <span className="inline-flex items-center gap-1 text-xs text-amber-700">
                        <Star className="h-3 w-3 fill-amber-500 text-amber-500" /> {r.rating}
                      </span>
                    </div>
                    <p className="mt-1 text-muted">{r.body}</p>
                  </li>
                ))}
                {pharmacy.reviews.length === 0 ? <p className="text-muted">No reviews yet.</p> : null}
              </ul>
            </Card>

            <Card className="p-5">
              <h3 className="font-semibold">Contact</h3>
              <ul className="mt-3 space-y-2 text-sm text-muted">
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4" /> {pharmacy.phone}
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="h-4 w-4" /> {pharmacy.email}
                </li>
                <li className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0" /> {pharmacy.latitude.toFixed(4)}, {pharmacy.longitude.toFixed(4)}
                </li>
              </ul>
            </Card>
          </aside>
        </section>

        {others.length ? (
          <section className="mt-14">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl">Other pharmacies nearby</h2>
                <p className="mt-1 text-sm text-muted">Within 10 km of {pharmacy.name}.</p>
              </div>
              <Link href="/pharmacies">
                <Button variant="outline" size="sm">
                  View all
                </Button>
              </Link>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {others.map((p) => (
                <PharmacyCard
                  key={p.id}
                  pharmacy={{
                    slug: p.slug,
                    name: p.name,
                    city: p.city,
                    address: p.address,
                    ratingAverage: p.ratingAverage,
                    ratingCount: p.ratingCount,
                    openState: p.openState,
                    inventoryCount: p._count.inventory,
                    verified: p.status === "VERIFIED",
                    distanceKm: p.distanceKm,
                  }}
                />
              ))}
            </div>
          </section>
        ) : null}

        <p className="mt-12 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">
          MediFind shares pharmacy and price information only. It is not medical advice. Confirm stock and prescription
          requirements directly with the pharmacy before visiting.
        </p>
      </div>
    </main>
  );
}
