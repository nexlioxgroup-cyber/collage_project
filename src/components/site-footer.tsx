import Link from "next/link";
import { HeartPulse, Mail, MapPin, Phone } from "lucide-react";

const columns = [
  {
    title: "Discover",
    links: [
      { href: "/medicines", label: "Medicine catalog" },
      { href: "/pharmacies", label: "Pharmacy directory" },
      { href: "/map", label: "Nearby map" },
      { href: "/medicines?category=pain-relief", label: "Pain relief" },
      { href: "/medicines?category=vitamins", label: "Vitamins" },
    ],
  },
  {
    title: "For pharmacies",
    links: [
      { href: "/register/pharmacy", label: "Register your pharmacy" },
      { href: "/login", label: "Owner login" },
      { href: "/pharmacy-dashboard", label: "Pharmacy dashboard" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/register", label: "Create account" },
      { href: "/login", label: "Sign in" },
      { href: "/forgot-password", label: "Reset password" },
      { href: "/dashboard", label: "Customer dashboard" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-4 border-t border-line bg-brand-dark text-white">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/10">
              <HeartPulse className="h-5 w-5" />
            </span>
            <span className="font-serif text-xl">MediFind</span>
          </Link>
          <p className="mt-4 max-w-xs text-sm text-white/65">
            Find medicine at the right pharmacy. Compare availability and prices across verified stores near you.
          </p>
          <ul className="mt-5 space-y-2 text-sm text-white/70">
            <li className="flex items-center gap-2">
              <MapPin className="h-4 w-4" /> Nabadwip, West Bengal
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4" /> hello@medifind.example
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4" /> +91 98300 00000
            </li>
          </ul>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-white/50">{col.title}</h3>
            <ul className="mt-4 space-y-2 text-sm">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-white/75 transition hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-6 text-xs text-white/50 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} MediFind. Demo project — not a real pharmacy service.</p>
          <p>Information only. MediFind does not provide medical advice, diagnosis, or treatment.</p>
        </div>
      </div>
    </footer>
  );
}
