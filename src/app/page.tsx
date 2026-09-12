import Link from "next/link";
import { Button } from "@/components/ui/button";
import { HomeSearch } from "@/features/search/home-search";
import { MapPin, ShieldCheck, Sparkles, Wallet } from "lucide-react";

export default function HomePage() {
  return (
    <main>
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-2 md:items-center md:py-20">
        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-brand">Pharmacy discovery</p>
          <h1 className="font-serif text-4xl leading-[1.1] tracking-tight md:text-6xl">
            Find the right medicine at the right pharmacy.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted">
            Search nearby pharmacies, check availability and compare prices. Browsing is free — no account required.
          </p>
          <HomeSearch />
          <p className="mt-6 text-xs text-muted">
            MediFind shares pharmacy and price information. It is not a doctor and does not provide medical advice.
          </p>
        </div>
        <div className="overflow-hidden rounded-[2rem] border border-line bg-[linear-gradient(160deg,#123832,#0f6e64_45%,#c45c26)] p-8 text-white shadow-2xl">
          <p className="text-sm uppercase tracking-widest text-white/70">Tonight nearby</p>
          <div className="mt-8 space-y-4">
            {[
              ["Nabadwip Care Pharmacy", "0.8 km", "₹29"],
              ["Ganga Medical Store", "1.2 km", "₹32"],
              ["Sri Chaitanya Pharmacy", "2.1 km", "₹35"],
            ].map(([n, d, p]) => (
              <div key={n} className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3 backdrop-blur">
                <div>
                  <p className="font-medium">{n}</p>
                  <p className="text-sm text-white/70">{d} · Dolo 650</p>
                </div>
                <p className="text-lg font-semibold">{p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-4 px-4 pb-16 md:grid-cols-4">
        {[
          { icon: MapPin, title: "Find Nearby", body: "Radius search from your location or any PIN code." },
          { icon: Wallet, title: "Compare Prices", body: "See MRP, selling price and savings without guesswork." },
          { icon: Sparkles, title: "Check Availability", body: "Stock freshness labels so you know when data was updated." },
          { icon: ShieldCheck, title: "Trusted Pharmacies", body: "Verified listings reviewed by the MediFind admin team." },
        ].map((f) => (
          <div key={f.title} className="rounded-2xl border border-line bg-card p-5">
            <f.icon className="mb-3 h-5 w-5 text-brand" />
            <h3 className="font-semibold">{f.title}</h3>
            <p className="mt-2 text-sm text-muted">{f.body}</p>
          </div>
        ))}
      </section>
      <section className="border-t border-line bg-brand-dark py-16 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 md:flex-row md:items-center">
          <div>
            <h2 className="font-serif text-3xl">Own a Pharmacy?</h2>
            <p className="mt-2 text-white/70">Add your pharmacy, publish inventory, and receive medicine requests.</p>
          </div>
          <Link href="/register/pharmacy">
            <Button variant="accent" size="lg">
              Register Your Pharmacy
            </Button>
          </Link>
        </div>
      </section>
    </main>
  );
}
