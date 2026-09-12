import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { CompareOffers } from "@/features/medicines/compare-offers";
import { Badge } from "@/components/ui/card";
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
  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <p className="text-sm text-muted">{medicine.category?.name}</p>
      <h1 className="font-serif text-4xl">{medicine.name}</h1>
      <p className="mt-2 text-lg text-muted">
        {medicine.genericName} {medicine.strength} · {medicine.dosageForm}
        {medicine.manufacturerName ? ` · ${medicine.manufacturerName}` : ""}
      </p>
      <div className="mt-3 flex gap-2">
        {medicine.prescriptionRequired ? <Badge tone="warn">Prescription required</Badge> : <Badge>OTC / information only</Badge>}
      </div>
      {medicine.prescriptionRequired ? (
        <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
          This medicine may require a valid prescription. MediFind does not sell prescription medicines without pharmacy review.
        </p>
      ) : null}
      <CompareOffers medicineId={medicine.id} />
      {medicine.alternativesAs.length ? (
        <section className="mt-10">
          <h2 className="font-serif text-2xl">Generic alternatives</h2>
          <ul className="mt-3 space-y-2">
            {medicine.alternativesAs.map((a) => (
              <li key={a.id} className="text-sm">
                {a.alternative.name} · {a.alternative.genericName}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </main>
  );
}
