import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Card, Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AdminVerify } from "@/features/admin/verify";
import { AdminSettings } from "@/features/admin/settings";
import { getFreshnessConfig } from "@/lib/settings";
import { ArrowUpRight, ClipboardList, Pill, ShieldCheck, Store, Users } from "lucide-react";

const ROLE_TONE: Record<string, "brand" | "good" | "warn" | "muted"> = {
  ADMIN: "warn",
  PHARMACY_OWNER: "brand",
  PHARMACY_STAFF: "brand",
  CUSTOMER: "muted",
};

export default async function AdminPage() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") redirect("/login");

  const [
    users,
    pharmacies,
    medicines,
    inventory,
    requests,
    reviews,
    pendingPharmacies,
    pendingCount,
    recentUsers,
    recentAudit,
    freshness,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.pharmacy.count(),
    prisma.medicine.count(),
    prisma.pharmacyMedicine.count(),
    prisma.medicineRequest.count(),
    prisma.review.count(),
    prisma.pharmacy.findMany({ orderBy: { createdAt: "desc" }, take: 40 }),
    prisma.pharmacy.count({ where: { status: "PENDING_VERIFICATION" } }),
    prisma.user.findMany({ orderBy: { createdAt: "desc" }, take: 8, select: { id: true, name: true, email: true, role: true, createdAt: true } }),
    prisma.adminAction.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      include: { admin: { select: { name: true } } },
    }),
    getFreshnessConfig(),
  ]);

  const verified = pharmacies ? await prisma.pharmacy.count({ where: { status: "VERIFIED" } }) : 0;

  return (
    <main>
      <section className="border-b border-line bg-gradient-to-b from-amber-100/40 to-transparent">
        <div className="container-page py-8 md:py-12">
          <p className="eyebrow">
            <ShieldCheck className="h-3.5 w-3.5" /> Platform admin
          </p>
          <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-serif text-4xl leading-tight tracking-tight md:text-5xl">Admin console</h1>
              <p className="mt-2 text-muted">Verification, catalog oversight, and platform settings.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/pharmacies">
                <Button variant="outline">
                  <Store className="h-4 w-4" /> Public directory
                </Button>
              </Link>
              <Link href="/medicines">
                <Button variant="outline">
                  <Pill className="h-4 w-4" /> Catalog
                </Button>
              </Link>
            </div>
          </div>
          {pendingCount > 0 ? (
            <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              {pendingCount} pharmacy submission{pendingCount === 1 ? "" : "s"} awaiting verification.
            </div>
          ) : null}

          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
            {[
              ["Users", users],
              ["Pharmacies", pharmacies],
              ["Verified", verified],
              ["Pending", pendingCount],
              ["Medicines", medicines],
              ["Inventory", inventory],
              ["Requests", requests],
            ].map(([label, value]) => (
              <Card key={String(label)} className="p-4">
                <p className="text-xs text-muted">{label}</p>
                <p className="mt-1 text-2xl font-semibold">{value}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <div className="container-page py-10">
        <section>
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl">Pharmacy verification</h2>
              <p className="mt-1 text-sm text-muted">Approve, reject, suspend, or reactivate listings.</p>
            </div>
            <Badge tone={reviews ? "good" : "muted"}>{reviews} published reviews</Badge>
          </div>
          <AdminVerify pharmacies={pendingPharmacies} />
        </section>

        <section className="mt-10 grid gap-6 lg:grid-cols-2">
          <Card className="p-5">
            <h2 className="flex items-center gap-2 font-semibold">
              <Users className="h-4 w-4 text-brand" /> Newest users
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs uppercase text-muted">
                  <tr>
                    <th className="pb-2 font-medium">Name</th>
                    <th className="pb-2 font-medium">Email</th>
                    <th className="pb-2 font-medium">Role</th>
                  </tr>
                </thead>
                <tbody>
                  {recentUsers.map((u) => (
                    <tr key={u.id} className="border-t border-line">
                      <td className="py-2 pr-2 font-medium">{u.name}</td>
                      <td className="py-2 pr-2 text-muted">{u.email}</td>
                      <td className="py-2">
                        <Badge tone={ROLE_TONE[u.role] ?? "muted"}>{u.role.replaceAll("_", " ")}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="flex items-center gap-2 font-semibold">
              <ClipboardList className="h-4 w-4 text-brand" /> Recent audit log
            </h2>
            <ul className="mt-4 space-y-3 text-sm">
              {recentAudit.map((a) => (
                <li key={a.id} className="rounded-xl bg-background/60 p-3">
                  <p className="font-medium">
                    {a.action} · {a.entityType}
                  </p>
                  <p className="text-xs text-muted">
                    by {a.admin.name} · {a.createdAt.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                  </p>
                </li>
              ))}
              {recentAudit.length === 0 ? <p className="text-muted">No admin actions recorded yet.</p> : null}
            </ul>
          </Card>
        </section>

        <section className="mt-10">
          <h2 className="font-serif text-2xl">Settings</h2>
          <AdminSettings freshness={freshness} />
        </section>

        <section className="mt-10 grid gap-4 sm:grid-cols-3">
          {[
            { href: "/admin", label: "Medicine database", body: "Review the master catalog used by pharmacies.", icon: Pill },
            { href: "/admin", label: "Audit log", body: "Track every administrative approval and change.", icon: ClipboardList },
            { href: "/pharmacies", label: "Browse listings", body: "See exactly what customers see on the public site.", icon: ArrowUpRight },
          ].map((q) => (
            <Link key={q.label} href={q.href} className="card-hover rounded-2xl border border-line bg-card p-5">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand/10 text-brand">
                <q.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-semibold">{q.label}</h3>
              <p className="mt-1 text-sm text-muted">{q.body}</p>
            </Link>
          ))}
        </section>

        <p className="mt-10 text-xs text-muted">
          Signed in as {session.email}. Admin actions are recorded in the audit log.
        </p>
      </div>
    </main>
  );
}
