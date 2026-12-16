import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/header";
import { site } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: `${site.name} — local classes near you`, template: `%s · ${site.name}` },
  description: site.tagline,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <footer className="bg-brand-900 text-brand-100">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-brand-200 sm:flex-row sm:justify-between">
            <p>
              © {new Date().getFullYear()} {site.name}
            </p>
            <nav className="flex gap-4">
              <Link href="/classes" className="hover:text-white">
                Browse classes
              </Link>
              <Link href="/dashboard/listings/new" className="hover:text-white">
                List a class
              </Link>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
