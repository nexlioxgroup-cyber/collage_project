import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Clock3,
  Compass,
  HeartPulse,
  MapPin,
  Pill,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { HomeSearch } from "@/features/search/home-search";
import { MedicineCard, PharmacyCard } from "@/components/cards";
import { SectionHeading } from "@/components/section-heading";
import { prisma } from "@/lib/prisma";
import { getOpenState } from "@/lib/hours";

export default async function HomePage() {
  const [medicineCount, pharmacyCount, cities, categories, popular, topPharmacies, ratingAgg] = await Promise.all([
    prisma.medicine.count({ where: { active: true } }),
    prisma.pharmacy.count({ where: { status: "VERIFIED" } }),
    prisma.pharmacy.findMany({ where: { status: "VERIFIED" }, distinct: ["city"], select: { city: true } }),
    prisma.category.findMany({
      orderBy: { medicines: { _count: "desc" } },
      take: 8,
      include: { _count: { select: { medicines: true } } },
    }),
    prisma.medicine.findMany({
      where: { active: true },
      orderBy: { name: "asc" },
      take: 8,
      include: { category: true },
    }),
    prisma.pharmacy.findMany({
      where: { status: "VERIFIED" },
      orderBy: [{ ratingAverage: "desc" }, { ratingCount: "desc" }],
      take: 4,
      include: { hours: true, _count: { select: { inventory: true } } },
    }),
    prisma.pharmacy.aggregate({ where: { status: "VERIFIED" }, _avg: { ratingAverage: true } }),
  ]);

  const avgRating = (ratingAgg._avg.ratingAverage ?? 0).toFixed(1);

  const features = [
    { icon: MapPin, title: "Nearby discovery", body: "Find verified pharmacies around you using distance-aware search." },
    { icon: Wallet, title: "Real price comparison", body: "See MRP, selling price, and savings side by side before you visit." },
    { icon: Clock3, title: "Fresh availability", body: "Stock labels show when a pharmacy last updated its inventory." },
    { icon: ShieldCheck, title: "Verified listings", body: "Owners submit details and the admin team reviews every pharmacy." },
    { icon: Search, title: "Forgiving search", body: "Typo-tolerant matching across brand, generic, strength, and category." },
    { icon: HeartPulse, title: "Safety first", body: "Prescription-only medicines are clearly flagged and never auto-sold." },
  ];

  const steps = [
    { icon: Search, title: "Search a medicine", body: "Type a brand like Dolo 650 or a generic like Paracetamol. Suggestions appear instantly." },
    { icon: Compass, title: "Compare nearby", body: "See which verified pharmacies stock it, their prices, stock status, and distance." },
    { icon: Store, title: "Visit or reserve", body: "Get directions or send a request/reserve so the pharmacy can keep it ready." },
  ];

  const testimonials = [
    {
      name: "Ananya Sen",
      role: "Customer, Nabadwip",
      quote: "I found Dolo 650 at a pharmacy two streets away for ₹20 less than I usually pay. The stock freshness label gave me confidence to go.",
    },
    {
      name: "Rahul Das",
      role: "Owner, Ganga Medical Store",
      quote: "Updating our inventory takes a few minutes and customers now arrive knowing exactly what we have and what it costs.",
    },
    {
      name: "Dr. Meera Iyer",
      role: "Family physician, Krishnanagar",
      quote: "I point patients to MediFind to check availability. It clearly states it is information only, which matters to me.",
    },
  ];

  const faqs = [
    {
      q: "Is MediFind a pharmacy?",
      a: "No. MediFind is a discovery platform that shows pharmacy and price information. Medicines are not sold or delivered by MediFind, and no medical advice is provided.",
    },
    {
      q: "Do I need an account to browse?",
      a: "Browsing pharmacies, medicines, and prices is free and does not require login. An account is only needed to send requests, save favorites, or leave reviews.",
    },
    {
      q: "How accurate are the prices?",
      a: "Prices come from pharmacy owners. Each listing shows when it was last updated, so you can judge how fresh the information is before you travel.",
    },
    {
      q: "Can I reserve a prescription medicine?",
      a: "Prescription-required medicines are marked clearly. Any request is subject to the pharmacy verifying a valid prescription — MediFind does not dispense medicines.",
    },
  ];

  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden hero-glow text-white">
        <div className="absolute inset-0 grid-pattern opacity-40" aria-hidden />
        <div className="container-page relative grid gap-12 py-16 md:grid-cols-[1.05fr_0.95fr] md:items-center md:py-24">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-white/80">
              <Sparkles className="h-3.5 w-3.5" /> Pharmacy discovery
            </span>
            <h1 className="mt-5 font-serif text-4xl leading-[1.05] tracking-tight md:text-6xl">
              Find the right medicine
              <br />
              at the <span className="text-white/70 italic">right pharmacy.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-white/75">
              Search nearby pharmacies, check live availability, and compare prices in seconds. Browsing is free — no
              account required.
            </p>
            <HomeSearch />
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/70">
              {["Verified pharmacies", "No paid map key", "Free to browse", "Information only"].map((t) => (
                <span key={t} className="inline-flex items-center gap-1.5">
                  <BadgeCheck className="h-4 w-4 text-emerald-300" /> {t}
                </span>
              ))}
            </div>
          </div>

          <div className="relative animate-fade-up delay-2">
            <div className="absolute -left-6 -top-6 hidden h-24 w-24 rounded-3xl bg-white/10 blur-2xl md:block" aria-hidden />
            <div className="animate-float rounded-[2rem] border border-white/15 bg-white/10 p-5 shadow-2xl backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-widest text-white/60">Live example</p>
                  <p className="font-serif text-xl">Dolo 650 · 15s</p>
                </div>
                <span className="rounded-full bg-emerald-400/20 px-2.5 py-1 text-xs font-semibold text-emerald-200">
                  In stock
                </span>
              </div>
              <div className="mt-4 space-y-2.5">
                {[
                  ["Nabadwip Care Pharmacy", "0.8 km", "₹29", true],
                  ["Ganga Medical Store", "1.2 km", "₹32", false],
                  ["Sri Chaitanya Pharmacy", "2.1 km", "₹35", false],
                ].map(([name, dist, price, best]) => (
                  <div
                    key={String(name)}
                    className={`flex items-center justify-between rounded-2xl px-4 py-3 ${
                      best ? "bg-white/20 ring-1 ring-white/30" : "bg-white/10"
                    }`}
                  >
                    <div>
                      <p className="text-sm font-medium">{name}</p>
                      <p className="text-xs text-white/60">{dist} away</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-semibold">{price}</p>
                      {best ? <p className="text-[10px] font-semibold uppercase tracking-wide text-emerald-200">Best price</p> : null}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between rounded-2xl bg-black/20 px-4 py-3 text-xs text-white/70">
                <span>You could save up to ₹6</span>
                <span className="font-semibold text-white">Compare all →</span>
              </div>
            </div>
          </div>
        </div>

        {/* Stats strip */}
        <div className="relative border-t border-white/10 bg-black/15">
          <div className="container-page grid grid-cols-2 gap-6 py-6 md:grid-cols-4">
            {[
              ["Verified pharmacies", pharmacyCount.toLocaleString("en-IN")],
              ["Medicines catalogued", medicineCount.toLocaleString("en-IN")],
              ["Cities covered", cities.length.toLocaleString("en-IN")],
              ["Average rating", `${avgRating} / 5`],
            ].map(([label, value]) => (
              <div key={label}>
                <p className="font-serif text-2xl md:text-3xl">{value}</p>
                <p className="text-xs uppercase tracking-wider text-white/55">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="section">
        <div className="container-page">
          <SectionHeading
            eyebrow="Browse by need"
            title="Shop by category"
            description="From everyday pain relief to long-term care, jump straight into the category you need."
            action={
              <Link href="/medicines">
                <Button variant="outline" size="sm">
                  All medicines <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            }
          />
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map((c, i) => (
              <Link
                key={c.id}
                href={`/medicines?category=${c.slug}`}
                className={`card-hover animate-fade-up group rounded-2xl border border-line bg-card p-5 delay-${(i % 5) + 1}`}
              >
                <div className="flex items-center justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand/10 text-brand">
                    <Pill className="h-5 w-5" />
                  </span>
                  <ArrowRight className="h-4 w-4 text-muted transition group-hover:translate-x-0.5 group-hover:text-brand" />
                </div>
                <h3 className="mt-4 font-semibold">{c.name}</h3>
                <p className="text-sm text-muted">{c._count.medicines} medicines</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Popular medicines */}
      <section className="section border-y border-line bg-card/50">
        <div className="container-page">
          <SectionHeading
            eyebrow="Popular right now"
            title="Medicines people search for"
            description="Real catalog entries with generic names, strengths, and prescription flags."
            action={
              <Link href="/medicines">
                <Button variant="soft" size="sm">
                  Explore catalog <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            }
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {popular.map((m) => (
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
        </div>
      </section>

      {/* How it works */}
      <section className="section">
        <div className="container-page">
          <SectionHeading
            align="center"
            eyebrow="How it works"
            title="Three steps to the right pharmacy"
            description="No app, no signup, no surprises. Just clear information to help you decide where to go."
          />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {steps.map((s, i) => (
              <Card key={s.title} className="relative overflow-hidden p-6">
                <span className="absolute right-4 top-3 font-serif text-6xl text-brand/10">{i + 1}</span>
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand text-white">
                  <s.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-5 font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm text-muted">{s.body}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Top pharmacies */}
      <section className="section border-y border-line bg-card/50">
        <div className="container-page">
          <SectionHeading
            eyebrow="Trusted nearby"
            title="Top-rated pharmacies"
            description="Verified listings reviewed by the MediFind admin team, ranked by community ratings."
            action={
              <Link href="/pharmacies">
                <Button variant="outline" size="sm">
                  View directory <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            }
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {topPharmacies.map((p) => (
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
        </div>
      </section>

      {/* Why MediFind */}
      <section className="section">
        <div className="container-page grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <SectionHeading
              eyebrow="Why MediFind"
              title="Information you can actually act on"
              description="Built for real neighbourhoods, not just big chains. Every detail is designed to help you decide before you leave home."
            />
            <div className="mt-6 rounded-2xl border border-line bg-card p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-brand">
                <ShieldCheck className="h-4 w-4" /> Safety note
              </div>
              <p className="mt-2 text-sm text-muted">
                MediFind is information, not medical advice. It never diagnoses conditions or recommends prescription
                drugs from symptoms. Always consult a qualified professional.
              </p>
            </div>
            <Link href="/register" className="mt-6 inline-block">
              <Button>
                Create a free account <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {features.map((f) => (
              <div key={f.title} className="rounded-2xl border border-line bg-card p-5">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent/10 text-accent">
                  <f.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-semibold">{f.title}</h3>
                <p className="mt-1.5 text-sm text-muted">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section border-y border-line bg-brand-dark text-white">
        <div className="container-page">
          <div className="max-w-2xl">
            <p className="eyebrow text-white/60">Community</p>
            <h2 className="mt-3 font-serif text-3xl md:text-4xl">Loved by customers and pharmacy teams</h2>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {testimonials.map((t) => (
              <figure key={t.name} className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <div className="flex gap-1 text-amber-300">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <blockquote className="mt-4 text-sm text-white/80">“{t.quote}”</blockquote>
                <figcaption className="mt-5 border-t border-white/10 pt-4">
                  <p className="text-sm font-semibold">{t.name}</p>
                  <p className="text-xs text-white/50">{t.role}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section">
        <div className="container-page grid gap-10 md:grid-cols-[0.8fr_1.2fr]">
          <SectionHeading
            eyebrow="Questions"
            title="Frequently asked"
            description="Everything you need to know before using MediFind. Still curious? The docs cover the architecture and API."
          />
          <div className="space-y-3">
            {faqs.map((f) => (
              <details key={f.q} className="group rounded-2xl border border-line bg-card p-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                  {f.q}
                  <span className="text-brand transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section pt-0">
        <div className="container-page grid gap-4 md:grid-cols-2">
          <div className="rounded-3xl border border-line bg-gradient-to-br from-brand/10 to-card p-8">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand text-white">
              <HeartPulse className="h-6 w-6" />
            </span>
            <h2 className="mt-5 font-serif text-3xl">Looking for a medicine?</h2>
            <p className="mt-2 text-muted">Create a free account to send requests, save favourites, and track availability.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link href="/register">
                <Button>Create account</Button>
              </Link>
              <Link href="/medicines">
                <Button variant="outline">Browse medicines</Button>
              </Link>
            </div>
          </div>
          <div className="rounded-3xl border border-white/10 bg-brand-dark p-8 text-white">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10">
              <Store className="h-6 w-6" />
            </span>
            <h2 className="mt-5 font-serif text-3xl">Own a pharmacy?</h2>
            <p className="mt-2 text-white/70">Publish your inventory, get discovered nearby, and receive medicine requests.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link href="/register/pharmacy">
                <Button variant="accent">Register your pharmacy</Button>
              </Link>
              <Link href="/login">
                <Button variant="white">Owner login</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
