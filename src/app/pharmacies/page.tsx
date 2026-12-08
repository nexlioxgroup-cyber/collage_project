import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { ArrowRight, BadgeCheck, Building2, MapPin, Search, ShieldCheck, Store } from "lucide-react";
import { PharmacyCard } from "@/components/cards";
import { SectionHeading } from "@/components/section-heading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { prisma } from "@/lib/prisma";
import { getOpenState } from "@/lib/hours";

export const metadata = { title: "Find pharmacies" };

export default async function PharmaciesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; city?: string }>;
}) {
  const { q, city } = await searchParams;
  const search = q?.trim() ?? "";
  const cityFilter = city?.trim() ?? "";

  const where: Prisma.PharmacyWhereInput = {
    status: "VERIFIED",
    ...(cityFilter ? { city: { equals: cityFilter, mode: "insensitive" } } : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { address: { contains: search, mode: "insensitive" } },
            { city: { contains: search, mode: "insensitive" } },
            { pincode: { contains: search } },
          ],
        }
      : {}),
  };

  const [pharmacies, cities, total] = await Promise.all([
    prisma.pharmacy.findMany({
      where,
      orderBy: [{ ratingAverage: "desc" }, { ratingCount: "desc" }],
      take: 60,
      include: { hours: true, _count: { select: { inventory: true } } },
    }),
    prisma.pharmacy.findMany({
      where: { status: "VERIFIED" },
      distinct: ["city"],
      select: { city: true },
      orderBy: { city: "asc" },
    }),
    prisma.pharmacy.count({ where: { status: "VERIFIED" } }),
  ]);

  return (
    <main>
      <section className="border-b border-line bg-gradient-to-b from-brand/8 to-transparent">
        <div className="container-page py-12 md:py-16">
          <p className="eyebrow">
            <Store className="h-3.5 w-3.5" /> Pharmacy directory
          </p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl leading-tight tracking-tight md:text-5xl">
            Find a verified pharmacy near you
          </h1>
          <p className="mt-3 max-w-2xl text-muted">
            Browse {total} verified pharmacies across West Bengal. Search by name, area, city, or PIN code — then open a
            listing to see stock, prices, and opening hours.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <form action="/pharmacies" method="get" className="flex flex-1 gap-2">
              <Input
                name="q"
                defaultValue={search}
                placeholder="Search pharmacy name, area, city, or PIN"
                className="h-12"
                aria-label="Search pharmacies"
              />
              {cityFilter ? <input type="hidden" name="city" value={cityFilter} /> : null}
              <Button type="submit" size="lg">
                <Search className="h-4 w-4" /> Search
              </Button>
            </form>
            <Link href="/map">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                <MapPin className="h-4 w-4" /> Open nearby map
              </Button>
            </Link>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Link
              href={search ? `/pharmacies?q=${encodeURIComponent(search)}` : "/pharmacies"}
              className={`rounded-full px-3.5 py-1.5 text-sm ${
                !cityFilter ? "bg-brand text-white" : "border border-line bg-white text-muted hover:text-foreground"
              }`}
            >
              All cities
            </Link>
            {cities.map((c) => (
              <Link
                key={c.city}
                href={`/pharmacies?city=${encodeURIComponent(c.city)}`}
                className={`rounded-full px-3.5 py-1.5 text-sm ${
                  cityFilter === c.city ? "bg-brand text-white" : "border border-line bg-white text-muted hover:text-foreground"
                }`}
              >
                {c.city}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section pt-10">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl">
                {pharmacies.length} {pharmacies.length === 1 ? "pharmacy" : "pharmacies"}
                {search ? ` matching “${search}”` : cityFilter ? ` in ${cityFilter}` : ""}
              </h2>
              <p className="mt-1 text-sm text-muted">Ranked by rating. Verified listings only.</p>
            </div>
            <Link href="/medicines">
              <Button variant="outline" size="sm">
                Browse medicines <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          {pharmacies.length ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {pharmacies.map((p) => (
                <PharmacyCard
                  key={p.id}
                  pharmacy={{
                    slug: p.slug,
                    name: p.name,
                    city: p.city,
                    address: p.address,
                    ratingAverage: p.ratingAverage,
                    ratingCount: p.ratingCount,
                    openState: getOpenState(p.hours),
                    inventoryCount: p._count.inventory,
                    verified: p.status === "VERIFIED",
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-3xl border border-dashed border-line bg-card p-10 text-center">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand/10 text-brand">
                <Building2 className="h-7 w-7" />
              </span>
              <h2 className="mt-4 font-serif text-2xl">No pharmacies matched</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted">
                Try a nearby city such as Nabadwip or Krishnanagar, or clear the filters to browse all verified
                pharmacies.
              </p>
              <Link href="/pharmacies" className="mt-5 inline-block">
                <Button variant="soft">Clear filters</Button>
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="section border-t border-line bg-card/50">
        <div className="container-page">
          <SectionHeading
            eyebrow="Trust & verification"
            title="How pharmacies get listed"
            description="Every listing goes through a review so customers can trust what they see."
          />
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              {
                icon: Store,
                title: "Owner registers",
                body: "The owner submits pharmacy details, license number, hours, and an exact map location.",
              },
              {
                icon: ShieldCheck,
                title: "Admin reviews",
                body: "The MediFind admin team checks the submission and approves, rejects, or suspends the listing.",
              },
              {
                icon: BadgeCheck,
                title: "Listing goes live",
                body: "Verified pharmacies appear in search and can publish inventory, prices, and staff.",
              },
            ].map((s) => (
              <div key={s.title} className="rounded-2xl border border-line bg-card p-5">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand/10 text-brand">
                  <s.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-semibold">{s.title}</h3>
                <p className="mt-1.5 text-sm text-muted">{s.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-3xl border border-line bg-card p-6 md:flex-row md:items-center">
            <div>
              <h3 className="font-serif text-2xl">Run a pharmacy?</h3>
              <p className="mt-1 text-sm text-muted">Add your store, publish inventory, and receive medicine requests.</p>
            </div>
            <Link href="/register/pharmacy">
              <Button variant="accent">
                Register your pharmacy <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
