import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-lg px-4 py-24 text-center">
      <h1 className="font-serif text-4xl">Page not found</h1>
      <p className="mt-3 text-muted">The pharmacy, medicine, or page you requested is not available.</p>
      <Link href="/" className="mt-6 inline-block text-brand">
        Back home
      </Link>
    </main>
  );
}
