import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Card } from "@/components/ui/card";
import { AdminVerify } from "@/features/admin/verify";

export default async function AdminPage() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") redirect("/login");
  const [users, pharmacies, medicines, inventory, pending] = await Promise.all([
    prisma.user.count(),
    prisma.pharmacy.count(),
    prisma.medicine.count(),
    prisma.pharmacyMedicine.count(),
    prisma.pharmacy.findMany({ orderBy: { createdAt: "desc" }, take: 30 }),
  ]);
  const verified = pharmacies ? await prisma.pharmacy.count({ where: { status: "VERIFIED" } }) : 0;
  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="font-serif text-4xl">Admin</h1>
      <nav className="mt-4 flex flex-wrap gap-2 text-sm text-muted">
        {["Overview", "Users", "Pharmacies", "Medicine Database", "Verification", "Audit Logs"].map((n) => (
          <span key={n} className="rounded-full bg-white px-3 py-1 text-foreground">
            {n}
          </span>
        ))}
      </nav>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {[
          ["Total users", users],
          ["Pharmacies", pharmacies],
          ["Verified", verified],
          ["Medicines", medicines],
          ["Inventory items", inventory],
        ].map(([l, v]) => (
          <Card key={String(l)} className="p-4">
            <p className="text-xs text-muted">{l}</p>
            <p className="text-2xl font-semibold">{v}</p>
          </Card>
        ))}
      </div>
      <section className="mt-10">
        <h2 className="font-serif text-2xl">Pharmacy verification</h2>
        <AdminVerify pharmacies={pending} />
      </section>
    </main>
  );
}
