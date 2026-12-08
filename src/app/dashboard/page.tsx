import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Badge, Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MedicineCard } from "@/components/cards";
import { ClientChangePassword } from "@/features/auth/change-password";
import { ProfileForm } from "@/features/auth/profile-form";
import {
  ArrowRight,
  Bell,
  Heart,
  MapPin,
  PackageCheck,
  Pill,
  Search,
  Store,
  UserRound,
} from "lucide-react";

const STATUS_TONE: Record<string, "good" | "warn" | "muted" | "brand" | "accent"> = {
  PENDING: "warn",
  ACCEPTED: "good",
  REJECTED: "muted",
  FULFILLED: "brand",
  CANCELLED: "muted",
};

export default async function CustomerDashboard() {
  const session = await getSession();
  if (!session) redirect("/login");

  const [user, requests, favoritesP, favoritesM, addresses, notifications, recommended] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.id },
      select: { name: true, email: true, phone: true, emailVerifiedAt: true, createdAt: true },
    }),
    prisma.medicineRequest.findMany({
      where: { customerId: session.id },
      include: { medicine: true, pharmacy: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.favoritePharmacy.findMany({ where: { userId: session.id }, include: { pharmacy: true } }),
    prisma.favoriteMedicine.findMany({ where: { userId: session.id }, include: { medicine: true } }),
    prisma.customerAddress.findMany({ where: { userId: session.id }, orderBy: { createdAt: "desc" } }),
    prisma.notification.count({ where: { userId: session.id, readAt: null } }),
    prisma.medicine.findMany({
      where: { active: true },
      include: { category: true },
      orderBy: { name: "asc" },
      take: 4,
    }),
  ]);

  const pending = requests.filter((r) => r.status === "PENDING").length;
  const accepted = requests.filter((r) => r.status === "ACCEPTED").length;

  return (
    <main>
      <section className="border-b border-line bg-gradient-to-b from-brand/8 to-transparent">
        <div className="container-page py-10 md:py-14">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="eyebrow">
                <UserRound className="h-3.5 w-3.5" /> Customer dashboard
              </p>
              <h1 className="mt-3 font-serif text-4xl leading-tight tracking-tight md:text-5xl">Hello, {user?.name}</h1>
              <p className="mt-2 text-muted">
                {user?.email}
                {user?.emailVerifiedAt ? (
                  <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                    Email verified
                  </span>
                ) : (
                  <Link href="/verify-email" className="ml-2 text-xs font-semibold text-amber-700 underline">
                    Verify your email
                  </Link>
                )}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/medicines">
                <Button>
                  <Search className="h-4 w-4" /> Find medicine
                </Button>
              </Link>
              <Link href="/pharmacies">
                <Button variant="outline">
                  <Store className="h-4 w-4" /> Pharmacies
                </Button>
              </Link>
            </div>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Open requests", value: pending, icon: PackageCheck },
              { label: "Accepted", value: accepted, icon: PackageCheck },
              { label: "Favorite pharmacies", value: favoritesP.length, icon: Heart },
              { label: "Unread notifications", value: notifications, icon: Bell },
            ].map((s) => (
              <Card key={s.label} className="p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted">{s.label}</p>
                  <s.icon className="h-4 w-4 text-brand" />
                </div>
                <p className="mt-1 text-2xl font-semibold">{s.value}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <div className="container-page py-10">
        <section className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">My requests</h2>
              <Link href="/medicines" className="text-xs font-semibold text-brand">
                New request
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {requests.map((r) => (
                <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-background/60 p-3">
                  <div>
                    <p className="text-sm font-medium">
                      {r.medicine.name} × {r.quantity}
                    </p>
                    <p className="text-xs text-muted">
                      {r.pharmacy.name} · {r.createdAt.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                    </p>
                    {r.note ? <p className="mt-1 text-xs text-muted">“{r.note}”</p> : null}
                  </div>
                  <Badge tone={STATUS_TONE[r.status] ?? "muted"}>{r.status.replace("_", " ")}</Badge>
                </div>
              ))}
              {requests.length === 0 ? (
                <div className="rounded-xl border border-dashed border-line p-6 text-center text-sm text-muted">
                  No requests yet. Open a medicine and choose “Request / Reserve”.
                </div>
              ) : null}
            </div>
          </Card>

          <div className="space-y-6">
            <Card className="p-5">
              <h2 className="font-semibold">Favorites</h2>
              <div className="mt-4 space-y-3 text-sm">
                {favoritesP.map((f) => (
                  <Link
                    key={f.id}
                    href={`/pharmacy/${f.pharmacy.slug}`}
                    className="flex items-center gap-2 rounded-xl bg-background/60 p-3 hover:text-brand"
                  >
                    <Store className="h-4 w-4 text-accent" />
                    <span className="font-medium">{f.pharmacy.name}</span>
                  </Link>
                ))}
                {favoritesM.map((f) => (
                  <Link
                    key={f.id}
                    href={`/medicine/${f.medicine.slug}`}
                    className="flex items-center gap-2 rounded-xl bg-background/60 p-3 hover:text-brand"
                  >
                    <Pill className="h-4 w-4 text-brand" />
                    <span className="font-medium">{f.medicine.name}</span>
                  </Link>
                ))}
                {favoritesP.length + favoritesM.length === 0 ? (
                  <p className="text-muted">No favorites yet. Save a pharmacy or medicine to see it here.</p>
                ) : null}
              </div>
            </Card>

            <Card className="p-5">
              <h2 className="font-semibold">Saved addresses</h2>
              <div className="mt-3 space-y-2 text-sm">
                {addresses.map((a) => (
                  <div key={a.id} className="rounded-xl bg-background/60 p-3">
                    <p className="flex items-center gap-1.5 font-medium">
                      <MapPin className="h-3.5 w-3.5 text-brand" /> {a.label}
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      {a.line1}
                      {a.line2 ? `, ${a.line2}` : ""}, {a.city} {a.pincode}
                    </p>
                  </div>
                ))}
                {addresses.length === 0 ? (
                  <p className="text-muted">No addresses saved yet. Address management is available through the API.</p>
                ) : null}
              </div>
            </Card>
          </div>
        </section>

        <section className="mt-10">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl">Recommended medicines</h2>
              <p className="mt-1 text-sm text-muted">Common catalog entries to start comparing nearby prices.</p>
            </div>
            <Link href="/medicines">
              <Button variant="outline" size="sm">
                View all <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recommended.map((m) => (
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

        <section className="mt-10 grid gap-6 lg:grid-cols-2">
          <Card className="p-5">
            <h2 className="font-semibold">Profile</h2>
            <p className="mt-1 text-sm text-muted">Update your name and phone number.</p>
            <ProfileForm name={user?.name ?? ""} phone={user?.phone ?? null} />
          </Card>
          <Card className="p-5">
            <h2 className="font-semibold">Security</h2>
            <p className="mt-1 text-sm text-muted">Change your password. You will stay signed in on this device.</p>
            <ClientChangePassword />
          </Card>
        </section>

        <p className="mt-10 text-xs text-muted">
          Member since {user?.createdAt?.toLocaleDateString("en-IN", { month: "long", year: "numeric" }) ?? "—"}. MediFind
          is information only and does not provide medical advice.
        </p>
      </div>
    </main>
  );
}
