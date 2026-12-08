import Link from "next/link";
import { ArrowRight, Info, Pill, SearchX, ShieldAlert, Sparkles } from "lucide-react";
import { MedicineAutocomplete } from "@/features/search/autocomplete";
import { MedicineCard, type MedicineCardData } from "@/components/cards";
import { SectionHeading } from "@/components/section-heading";
import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/prisma";
import { searchMedicines } from "@/modules/medicines/service";

export const metadata = { title: "Medicines" };

const SUGGESTED = ["Dolo 650", "Paracetamol", "Cetirizine", "Azithromycin", "ORS", "Pantoprazole", "Vitamin D3", "Combiflam"];

export default async function MedicinesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const { q, category } = await searchParams;
  const query = q?.trim() ?? "";
  const activeCategory = category?.trim() ?? "";

  const categories = await prisma.category.findMany({
    orderBy: { medicines: { _count: "desc" } },
    include: { _count: { select: { medicines: true } } },
  });

  let cards: MedicineCardData[] = [];

  if (query) {
    const results = await searchMedicines(query, 60);
    cards = results.map((m) => ({
      slug: m.slug,
      name: m.name,
      genericName: m.genericName,
      strength: m.strength,
      dosageForm: m.dosageForm,
      manufacturerName: m.manufacturerName,
      prescriptionRequired: m.prescriptionRequired,
      categoryName: m.categoryName,
    }));
  } else {
    const rows = await prisma.medicine.findMany({
      where: { active: true, ...(activeCategory ? { category: { slug: activeCategory } } : {}) },
      orderBy: { name: "asc" },
      take: 60,
      include: { category: true },
    });
    cards = rows.map((m) => ({
      slug: m.slug,
      name: m.name,
      genericName: m.genericName,
      strength: m.strength,
      dosageForm: m.dosageForm,
      manufacturerName: m.manufacturerName,
      prescriptionRequired: m.prescriptionRequired,
      categoryName: m.category?.name,
    }));
  }

  const currentCategory = categories.find((c) => c.slug === activeCategory);
  const heading = query
    ? `Results for “${query}”`
    : currentCategory
      ? currentCategory.name
      : "Browse the medicine catalog";

  return (
    <main>
      <section className="border-b border-line bg-gradient-to-b from-brand/8 to-transparent">
        <div className="container-page py-12 md:py-16">
          <p className="eyebrow">
            <Pill className="h-3.5 w-3.5" /> Medicine catalog
          </p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl leading-tight tracking-tight md:text-5xl">{heading}</h1>
          <p className="mt-3 max-w-2xl text-muted">
            Search by brand, generic name, strength, or category. Results are typo-tolerant, then compared against nearby
            pharmacy prices.
          </p>
          <div className="mt-6 max-w-2xl">
            <MedicineAutocomplete defaultValue={query} />
          </div>
        </div>
      </section>

      <section className="section pt-8">
        <div className="container-page">
          <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
            <Link
              href="/medicines"
              className={`shrink-0 rounded-full px-4 py-2 text-sm transition ${
                !activeCategory && !query ? "bg-brand text-white" : "border border-line bg-white text-muted hover:text-foreground"
              }`}
            >
              All medicines
            </Link>
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/medicines?category=${c.slug}`}
                className={`shrink-0 rounded-full px-4 py-2 text-sm transition ${
                  activeCategory === c.slug ? "bg-brand text-white" : "border border-line bg-white text-muted hover:text-foreground"
                }`}
              >
                {c.name} <span className="opacity-60">({c._count.medicines})</span>
              </Link>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl">
                {cards.length} {cards.length === 1 ? "medicine" : "medicines"}
                {query ? " found" : ""}
              </h2>
              <p className="mt-1 text-sm text-muted">
                {query
                  ? "Sorted by relevance. Open a medicine to compare nearby pharmacy prices."
                  : "Open any medicine to see which nearby pharmacies stock it and at what price."}
              </p>
            </div>
            <Link href="/map">
              <Button variant="outline" size="sm">
                Compare on map <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          {cards.length ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {cards.map((m) => (
                <MedicineCard key={m.slug} medicine={m} />
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-3xl border border-dashed border-line bg-card p-10 text-center">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand/10 text-brand">
                <SearchX className="h-7 w-7" />
              </span>
              <h2 className="mt-4 font-serif text-2xl">No medicines matched “{query}”</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted">
                Check the spelling, search the generic name (for example “Paracetamol” instead of a brand), or browse a
                category.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {SUGGESTED.slice(0, 5).map((s) => (
                  <Link key={s} href={`/medicines?q=${encodeURIComponent(s)}`}>
                    <Button variant="soft" size="sm">
                      {s}
                    </Button>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="section border-t border-line bg-card/50">
        <div className="container-page">
          <SectionHeading
            eyebrow="Popular searches"
            title="Not sure what to type?"
            description="Start with a common brand or generic name. MediFind also understands everyday terms like fever, cold, or acidity."
          />
          <div className="mt-6 flex flex-wrap gap-2">
            {SUGGESTED.map((s) => (
              <Link
                key={s}
                href={`/medicines?q=${encodeURIComponent(s)}`}
                className="rounded-full border border-line bg-white px-3.5 py-1.5 text-sm text-muted transition hover:border-brand/40 hover:text-foreground"
              >
                {s}
              </Link>
            ))}
            {["fever", "cold", "acidity", "allergy", "diabetes", "vitamin"].map((s) => (
              <Link
                key={s}
                href={`/medicines?q=${encodeURIComponent(s)}`}
                className="rounded-full border border-dashed border-line bg-transparent px-3.5 py-1.5 text-sm text-muted transition hover:border-brand/40 hover:text-foreground"
              >
                {s}
              </Link>
            ))}
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              {
                icon: Sparkles,
                title: "Typo tolerance",
                body: "Trigram matching catches misspellings like “paracitamol” and still surfaces Paracetamol.",
              },
              {
                icon: Info,
                title: "Clear metadata",
                body: "Generic name, strength, dosage form, manufacturer, and prescription status on every card.",
              },
              {
                icon: ShieldAlert,
                title: "Prescription flags",
                body: "Medicines that need a prescription are labelled so you know what to expect before visiting.",
              },
            ].map((f) => (
              <div key={f.title} className="rounded-2xl border border-line bg-card p-5">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand/10 text-brand">
                  <f.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-semibold">{f.title}</h3>
                <p className="mt-1.5 text-sm text-muted">{f.body}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">
            MediFind shares pharmacy and price information only. It is not medical advice and does not recommend
            prescription medicines based on symptoms. Always consult a qualified professional.
          </p>
        </div>
      </section>
    </main>
  );
}
