"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { HeartPulse, MapPinned, Menu, Search, UserRound } from "lucide-react";
import { useState } from "react";
import { Button } from "./ui/button";

const links = [
  { href: "/", label: "Home" },
  { href: "/pharmacies", label: "Find Pharmacies" },
  { href: "/medicines", label: "Medicines" },
  { href: "/map", label: "Map" },
];

export function SiteHeader({ role }: { role?: string | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const dash =
    role === "ADMIN" ? "/admin" : role === "CUSTOMER" ? "/dashboard" : role ? "/pharmacy-dashboard" : "/login";

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-[color-mix(in_srgb,var(--background)_82%,white)] backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-white">
            <HeartPulse className="h-5 w-5" />
          </span>
          <span className="font-serif text-xl">MediFind</span>
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`text-sm ${pathname === l.href ? "font-semibold text-brand" : "text-muted hover:text-foreground"}`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          <Link href="/medicines" className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-white px-3 text-sm text-muted">
            <Search className="h-4 w-4" /> Search
          </Link>
          {role ? (
            <>
              <Link href={dash}>
                <Button variant="outline" size="sm">
                  <UserRound className="h-4 w-4" /> Dashboard
                </Button>
              </Link>
              <Button variant="ghost" size="sm" onClick={logout}>
                Logout
              </Button>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Login
                </Button>
              </Link>
              <Link href="/register/pharmacy">
                <Button size="sm">Register Your Pharmacy</Button>
              </Link>
            </>
          )}
        </div>
        <button className="md:hidden" onClick={() => setOpen((v) => !v)} aria-label="Open menu">
          <Menu />
        </button>
      </div>
      {open ? (
        <div className="space-y-2 border-t border-line px-4 py-3 md:hidden">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="block py-1" onClick={() => setOpen(false)}>
              {l.label}
            </Link>
          ))}
          <Link href={role ? dash : "/login"} className="block py-1">
            {role ? "Dashboard" : "Login"}
          </Link>
        </div>
      ) : null}
    </header>
  );
}

export function MobileNav() {
  const pathname = usePathname();
  const items = [
    { href: "/", label: "Home", icon: HeartPulse },
    { href: "/pharmacies", label: "Explore", icon: Search },
    { href: "/map", label: "Map", icon: MapPinned },
    { href: "/dashboard", label: "Profile", icon: UserRound },
  ];
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-line bg-card/95 px-2 py-2 backdrop-blur md:hidden">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={`grid place-items-center gap-1 py-1 text-[11px] ${pathname === item.href ? "text-brand" : "text-muted"}`}
        >
          <item.icon className="h-4 w-4" />
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
