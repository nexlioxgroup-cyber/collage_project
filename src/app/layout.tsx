import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { SiteHeader, MobileNav } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getSession } from "@/lib/auth";

const sans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
});
const serif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: {
    default: "MediFind — Find medicine at the right pharmacy",
    template: "%s · MediFind",
  },
  description: "Discover nearby pharmacies, check availability, and compare medicine prices. Information only — not medical advice.",
  openGraph: {
    title: "MediFind",
    description: "Find nearby pharmacies and compare medicine prices.",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: "MediFind" },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const session = await getSession();
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} h-full antialiased`}>
      <body className="min-h-full bg-background pb-16 text-foreground md:pb-0">
        <Providers>
          <SiteHeader role={session?.role} />
          {children}
          <SiteFooter />
          <MobileNav />
        </Providers>
      </body>
    </html>
  );
}
