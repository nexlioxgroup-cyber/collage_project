import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Card } from "@/components/ui/card";
import { ClientChangePassword } from "@/features/auth/change-password";
import Link from "next/link";

export default async function CustomerDashboard() {
  const session = await getSession();
  if (!session) redirect("/login");
  const [requests, favoritesP, favoritesM] = await Promise.all([
    prisma.medicineRequest.findMany({ where: { customerId: session.id }, include: { medicine: true, pharmacy: true }, orderBy: { createdAt: "desc" } }),
    prisma.favoritePharmacy.findMany({ where: { userId: session.id }, include: { pharmacy: true } }),
    prisma.favoriteMedicine.findMany({ where: { userId: session.id }, include: { medicine: true } }),
  ]);
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-serif text-4xl">Hello, {session.name}</h1>
      <p className="mt-2 text-muted">Requests, favorites, and account settings.</p>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <Card className="p-5">
          <p className="text-sm text-muted">Open requests</p>
          <p className="text-3xl font-semibold">{requests.filter((r) => r.status === "PENDING").length}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-muted">Favorite pharmacies</p>
          <p className="text-3xl font-semibold">{favoritesP.length}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-muted">Favorite medicines</p>
          <p className="text-3xl font-semibold">{favoritesM.length}</p>
        </Card>
      </div>
      <section className="mt-10 grid gap-8 md:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-semibold">My requests</h2>
          <ul className="mt-3 space-y-3 text-sm">
            {requests.map((r) => (
              <li key={r.id} className="flex justify-between gap-2">
                <span>
                  {r.medicine.name} × {r.quantity} at {r.pharmacy.name}
                </span>
                <span className="text-muted">{r.status}</span>
              </li>
            ))}
            {requests.length === 0 ? <p className="text-muted">No requests yet.</p> : null}
          </ul>
        </Card>
        <Card className="p-5">
          <h2 className="font-semibold">Favorites</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {favoritesP.map((f) => (
              <li key={f.id}>
                <Link href={`/pharmacy/${f.pharmacy.slug}`} className="text-brand">
                  {f.pharmacy.name}
                </Link>
              </li>
            ))}
            {favoritesM.map((f) => (
              <li key={f.id}>
                <Link href={`/medicine/${f.medicine.slug}`}>{f.medicine.name}</Link>
              </li>
            ))}
          </ul>
        </Card>
      </section>
      <Card className="mt-8 p-5">
        <h2 className="font-semibold">Profile</h2>
        <p className="mt-2 text-sm text-muted">
          {session.name} · {session.email}
        </p>
        <ClientChangePassword />
      </Card>
    </main>
  );
}
