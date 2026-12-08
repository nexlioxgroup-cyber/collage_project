"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { HeartPulse, LayoutDashboard, LogOut, MapPinned, Menu, Search, Store, UserRound, X } from "lucide-react";
import { useState } from "react";
import { Button } from "./ui/button";

const links = [
  { href: "/", label: "Home" },
  { href: "/pharmacies", label: "Pharmacies" },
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
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-[color-mix(in_srgb,var(--background)_82%,white)] backdrop-blur-md">
      <div className="container-page flex items-center justify-between gap-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand to-brand-dark text-white shadow-soft">
            <HeartPulse className="h-5 w-5" />
          </span>
          <span className="font-serif text-xl">MediFind</span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-full px-3.5 py-2 text-sm transition ${
                isActive(l.href) ? "bg-brand/10 font-semibold text-brand" : "text-muted hover:bg-white/70 hover:text-foreground"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Link
            href="/medicines"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-white px-3.5 text-sm text-muted transition hover:border-brand/40 hover:text-foreground"
          >
            <Search className="h-4 w-4" /> Search
          </Link>
          {role ? (
            <>
              <Link href={dash}>
                <Button variant="outline" size="sm">
                  <LayoutDashboard className="h-4 w-4" /> Dashboard
                </Button>
              </Link>
              <Button variant="ghost" size="sm" onClick={logout}>
                <LogOut className="h-4 w-4" /> Logout
              </Button>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Sign in
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm">
                  <UserRound className="h-4 w-4" /> Get started
                </Button>
              </Link>
              <Link href="/register/pharmacy">
                <Button variant="soft" size="sm">
                  <Store className="h-4 w-4" /> For pharmacies
                </Button>
              </Link>
            </>
          )}
        </div>

        <button
          className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-white lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open ? (
        <div className="border-t border-line bg-card px-4 py-4 lg:hidden">
          <nav className="space-y-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`block rounded-xl px-3 py-2 text-sm ${
                  isActive(l.href) ? "bg-brand/10 font-semibold text-brand" : "text-foreground"
                }`}
                onClick={() => setOpen(false)}
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 grid gap-2">
            {role ? (
              <>
                <Link href={dash} onClick={() => setOpen(false)}>
                  <Button variant="outline" className="w-full">
                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                  </Button>
                </Link>
                <Button variant="ghost" className="w-full" onClick={logout}>
                  <LogOut className="h-4 w-4" /> Logout
                </Button>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setOpen(false)}>
                  <Button variant="outline" className="w-full">
                    Sign in
                  </Button>
                </Link>
                <Link href="/register" onClick={() => setOpen(false)}>
                  <Button className="w-full">
                    <UserRound className="h-4 w-4" /> Create account
                  </Button>
                </Link>
                <Link href="/register/pharmacy" onClick={() => setOpen(false)}>
                  <Button variant="soft" className="w-full">
                    <Store className="h-4 w-4" /> Register pharmacy
                  </Button>
                </Link>
              </>
            )}
          </div>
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
