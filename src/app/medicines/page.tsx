import { MedicineAutocomplete } from "@/features/search/autocomplete";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export const metadata = { title: "Medicines" };

export default async function MedicinesPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const medicines = await prisma.medicine.findMany({
    where: q
      ? {
          active: true,
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { genericName: { contains: q, mode: "insensitive" } },
            { brandName: { contains: q, mode: "insensitive" } },
          ],
        }
      : { active: true },
    take: 40,
    orderBy: { name: "asc" },
    include: { category: true },
  });
  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="font-serif text-4xl">Medicines</h1>
      <p className="mt-2 text-muted">Search the master catalog, then compare nearby pharmacy prices.</p>
      <div className="mt-6">
        <MedicineAutocomplete />
      </div>
      <ul className="mt-8 grid gap-3 sm:grid-cols-2">
        {medicines.map((m) => (
          <li key={m.id}>
            <Link href={`/medicine/${m.slug}`} className="block rounded-2xl border border-line bg-card p-4 hover:border-brand">
              <p className="font-semibold">{m.name}</p>
              <p className="text-sm text-muted">
                {m.genericName} {m.strength} · {m.dosageForm}
              </p>
              {m.prescriptionRequired ? <p className="mt-2 text-xs font-semibold text-accent">Prescription required</p> : null}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
