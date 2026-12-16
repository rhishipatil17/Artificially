import { MapPin } from "lucide-react";
import Link from "next/link";
import { getSession } from "@/lib/session";
import { site } from "@/lib/site";
import { UserMenu } from "./user-menu";

export async function Header() {
  const session = await getSession();

  return (
    <header className="sticky top-0 z-30 border-b border-sand-200 bg-cream/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold text-sand-900">
          <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-800 text-white shadow-md shadow-brand-700/25">
            <MapPin className="size-5" strokeWidth={2.25} />
          </span>
          {site.name}
        </Link>

        <nav className="flex items-center gap-1 sm:gap-3">
          <Link href="/classes" className="hidden rounded-lg px-3 py-2 text-sm font-medium text-sand-600 hover:text-sand-900 sm:block">
            Browse classes
          </Link>
          <Link href="/dashboard/listings/new" className="btn-primary hidden sm:inline-flex">
            List a class
          </Link>
          {session ? (
            <UserMenu name={session.user.name} email={session.user.email} image={session.user.image ?? null} />
          ) : (
            <Link href="/sign-in" className="btn-secondary">
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
