import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { CompareOffers } from "@/features/medicines/compare-offers";
import { Badge, Card } from "@/components/ui/card";
import { MedicineCard } from "@/components/cards";
import { Button } from "@/components/ui/button";
import { formatInr } from "@/lib/money";
import { ArrowRight, Info, Pill, ShieldAlert, Store, Tag } from "lucide-react";
import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const medicine = await prisma.medicine.findUnique({ where: { slug } });
  return { title: medicine?.name ?? "Medicine", description: medicine?.genericName };
}

export default async function MedicinePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const medicine = await prisma.medicine.findUnique({
    where: { slug },
    include: { category: true, alternativesAs: { include: { alternative: true } } },
  });
  if (!medicine) notFound();

  const [offerStats, related] = await Promise.all([
    prisma.pharmacyMedicine.aggregate({
      where: { medicineId: medicine.id, disabled: false, availability: { not: "OUT_OF_STOCK" } },
      _count: true,
      _min: { pricePaise: true, mrpPaise: true },
    }),
    medicine.categoryId
      ? prisma.medicine.findMany({
          where: { active: true, categoryId: medicine.categoryId, id: { not: medicine.id } },
          include: { category: true },
          orderBy: { name: "asc" },
          take: 4,
        })
      : Promise.resolve([]),
  ]);

  const stockists = typeof offerStats._count === "number" ? offerStats._count : 0;
  const lowest = offerStats._min.pricePaise;

  const facts = [
    ["Generic name", medicine.genericName],
    ["Strength", medicine.strength || "—"],
    ["Dosage form", medicine.dosageForm],
    ["Pack size", medicine.packSize || "—"],
    ["Manufacturer", medicine.manufacturerName || "—"],
    ["Brand", medicine.brandName || "—"],
    ["Category", medicine.category?.name || "—"],
    ["SKU", medicine.sku || "—"],
  ];

  return (
    <main>
      <div className="border-b border-line bg-gradient-to-b from-brand/8 to-transparent">
        <div className="container-page py-10 md:py-14">
          <nav className="flex items-center gap-2 text-sm text-muted">
            <Link href="/" className="hover:text-foreground">
              Home
            </Link>
            <span>/</span>
            <Link href="/medicines" className="hover:text-foreground">
              Medicines
            </Link>
            <span>/</span>
            <span className="text-foreground">{medicine.name}</span>
          </nav>

          <div className="mt-6 grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-start">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {medicine.category ? <Badge tone="brand">{medicine.category.name}</Badge> : null}
                {medicine.prescriptionRequired ? (
                  <Badge tone="warn">Prescription required</Badge>
                ) : (
                  <Badge tone="good">Available over the counter</Badge>
                )}
              </div>
              <h1 className="mt-4 font-serif text-4xl leading-tight tracking-tight md:text-5xl">{medicine.name}</h1>
              <p className="mt-3 text-lg text-muted">
                {medicine.genericName}
                {medicine.strength ? ` · ${medicine.strength}` : ""} · {medicine.dosageForm}
                {medicine.manufacturerName ? ` · ${medicine.manufacturerName}` : ""}
              </p>
              <p className="mt-4 max-w-2xl text-muted">
                {medicine.description ??
                  `${medicine.name} is listed in the MediFind catalog as a ${medicine.dosageForm.toLowerCase()} containing ${medicine.genericName}${
                    medicine.strength ? ` ${medicine.strength}` : ""
                  }. Availability and pricing vary by pharmacy — compare nearby options below.`}
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <Card className="p-4">
                  <p className="flex items-center gap-1.5 text-xs text-muted">
                    <Store className="h-3.5 w-3.5" /> Stocking pharmacies
                  </p>
                  <p className="mt-1 text-2xl font-semibold">{stockists}</p>
                </Card>
                <Card className="p-4">
                  <p className="flex items-center gap-1.5 text-xs text-muted">
                    <Tag className="h-3.5 w-3.5" /> Lowest listed price
                  </p>
                  <p className="mt-1 text-2xl font-semibold">{lowest != null ? formatInr(lowest) : "—"}</p>
                </Card>
                <Card className="p-4">
                  <p className="text-xs text-muted">Typical MRP</p>
                  <p className="mt-1 text-2xl font-semibold">
                    {offerStats._min.mrpPaise != null ? formatInr(offerStats._min.mrpPaise) : "—"}
                  </p>
                </Card>
              </div>
            </div>

            <Card className="p-5">
              <h2 className="flex items-center gap-2 font-semibold">
                <Info className="h-4 w-4 text-brand" /> At a glance
              </h2>
              <dl className="mt-4 space-y-2.5 text-sm">
                {facts.map(([label, value]) => (
                  <div key={label} className="flex items-start justify-between gap-4 border-b border-line/70 pb-2 last:border-0 last:pb-0">
                    <dt className="text-muted">{label}</dt>
                    <dd className="text-right font-medium">{value}</dd>
                  </div>
                ))}
              </dl>
            </Card>
          </div>
        </div>
      </div>

      {medicine.prescriptionRequired ? (
        <div className="container-page mt-6">
          <p className="flex items-start gap-2 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            This medicine may require a valid prescription. MediFind does not sell prescription medicines without
            pharmacy review and does not provide medical advice.
          </p>
        </div>
      ) : null}

      <div className="container-page py-10 md:py-14">
        <CompareOffers medicineId={medicine.id} />

        <section className="mt-14 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <h2 className="font-serif text-2xl">About this listing</h2>
            <p className="mt-3 text-sm text-muted">
              This entry describes a catalog item, not a treatment recommendation. The generic name identifies the active
              ingredient, while the brand and manufacturer identify a specific product. Different pharmacies may stock
              different brands or pack sizes at different prices.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-muted">
              <li className="flex gap-2">
                <Pill className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                Form: {medicine.dosageForm}
                {medicine.packSize ? `, pack of ${medicine.packSize}` : ""}.
              </li>
              <li className="flex gap-2">
                <Pill className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                Always check the label and expiry on the pack you receive.
              </li>
              <li className="flex gap-2">
                <Pill className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                If symptoms persist, consult a qualified healthcare professional.
              </li>
            </ul>
          </div>

          <Card className="bg-brand-dark p-6 text-white">
            <h2 className="font-serif text-2xl">Own a pharmacy?</h2>
            <p className="mt-2 text-sm text-white/70">
              List this medicine with your price and stock level so nearby customers can find you.
            </p>
            <Link href="/register/pharmacy" className="mt-5 inline-block">
              <Button variant="accent">
                Register your pharmacy <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </Card>
        </section>

        {medicine.alternativesAs.length ? (
          <section className="mt-14">
            <h2 className="font-serif text-2xl">Generic alternatives</h2>
            <p className="mt-1 text-sm text-muted">Same or related active ingredient, often at a different price.</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {medicine.alternativesAs.map((a) => (
                <Link
                  key={a.id}
                  href={`/medicine/${a.alternative.slug}`}
                  className="card-hover rounded-2xl border border-line bg-card p-5"
                >
                  <p className="font-semibold">{a.alternative.name}</p>
                  <p className="mt-1 text-sm text-muted">
                    {a.alternative.genericName} {a.alternative.strength ?? ""}
                  </p>
                  <p className="mt-3 text-xs font-semibold text-brand">Compare prices →</p>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        {related.length ? (
          <section className="mt-14">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl">More in {medicine.category?.name ?? "this category"}</h2>
                <p className="mt-1 text-sm text-muted">Related catalog entries you may want to compare.</p>
              </div>
              {medicine.category ? (
                <Link href={`/medicines?category=${medicine.category.slug}`}>
                  <Button variant="outline" size="sm">
                    View category
                  </Button>
                </Link>
              ) : null}
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((m) => (
                <MedicineCard
                  key={m.id}
                  medicine={{
                    slug: m.slug,
                    name: m.name,
                    genericName: m.genericName,
                    strength: m.strength,
                    dosageForm: m.dosageForm,
                    manufacturerName: m.manufacturerName,
                    prescriptionRequired: m.prescriptionRequired,
                    categoryName: m.category?.name,
                  }}
                />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}
