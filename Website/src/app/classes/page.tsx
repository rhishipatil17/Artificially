import type { Metadata } from "next";
import Link from "next/link";
import { ListingCard } from "@/components/listing-card";
import { Pagination } from "@/components/pagination";
import { SearchForm } from "@/components/search-form";
import { getCategory } from "@/lib/categories";
import { searchListings, type SearchParams } from "@/lib/listings";

export const metadata: Metadata = { title: "Browse classes" };

function pick(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ClassesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const raw = await searchParams;
  const params: SearchParams = {
    q: pick(raw.q),
    category: pick(raw.category),
    location: pick(raw.location),
    lat: pick(raw.lat),
    lng: pick(raw.lng),
    radius: pick(raw.radius),
    page: pick(raw.page),
  };

  const result = await searchListings(params);
  const category = getCategory(params.category);

  const heading = [category?.label ?? "Classes", result.origin ? `within ${result.radiusKm} km of ${result.origin.label}` : null]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[280px_1fr]">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="card p-5">
          <h2 className="mb-4 font-semibold">Filter classes</h2>
          {/* key forces a fresh form when the URL changes */}
          <SearchForm key={JSON.stringify(params)} layout="sidebar" defaults={params} />
          {(params.q || params.category || params.location) && (
            <Link href="/classes" className="mt-3 block text-center text-sm text-sand-500 hover:text-sand-800">
              Clear filters
            </Link>
          )}
        </div>
      </aside>

      <section>
        <div className="mb-6">
          <h1 className="text-2xl font-bold">{heading}</h1>
          <p className="mt-1 text-sm text-sand-500">
            {result.total} {result.total === 1 ? "class" : "classes"} found
            {params.q ? ` matching “${params.q}”` : ""}
          </p>
          {result.locationNotFound && (
            <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
              We couldn&apos;t find “{params.location}”. Showing results from everywhere. Try a city name or postal code.
            </p>
          )}
        </div>

        {result.listings.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {result.listings.map((l) => (
              <ListingCard key={l.id} listing={l} distanceKm={l.distanceKm} />
            ))}
          </div>
        ) : (
          <div className="card p-10 text-center">
            <p className="font-medium">No classes match your search.</p>
            <p className="mt-1 text-sm text-sand-500">Try a larger distance, a different type, or fewer keywords.</p>
          </div>
        )}

        <Pagination page={result.page} pageCount={result.pageCount} params={params} />
      </section>
    </div>
  );
}
