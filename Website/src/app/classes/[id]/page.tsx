import { CalendarClock, ChevronRight, GraduationCap, MapPin, Tag } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryIcon, categoryTone, ListingPlaceholder } from "@/components/category-icon";
import { ContactForm } from "@/components/contact-form";
import { ReviewsSection } from "@/components/reviews-section";
import { Stars } from "@/components/stars";
import { getCategory } from "@/lib/categories";
import { formatLocation, formatPrice } from "@/lib/format";
import { imageUrl } from "@/lib/images";
import { getListingReviews, getListingWithOwner } from "@/lib/listings";
import { getSession } from "@/lib/session";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const listing = await getListingWithOwner(id);
  if (!listing || !listing.published) return { title: "Class not found" };
  return {
    title: listing.title,
    description: listing.description.slice(0, 160),
    openGraph: listing.imageKeys[0] ? { images: [imageUrl(listing.imageKeys[0])] } : undefined,
  };
}

export default async function ListingPage({ params }: Props) {
  const { id } = await params;
  const [listing, session] = await Promise.all([getListingWithOwner(id), getSession()]);

  const isOwner = !!session && listing?.userId === session.user.id;
  if (!listing || (!listing.published && !isOwner)) notFound();

  const { reviews, summary } = await getListingReviews(listing.id);

  const category = getCategory(listing.category);
  const tone = categoryTone(listing.category);
  const [cover, ...rest] = listing.imageKeys;
  const location = formatLocation(listing, { exact: true });
  // Approximate map link; uses the stored point, so it never reveals more than the owner chose
  // (for hidden addresses we round the coordinates to roughly 1 km).
  const precision = listing.showExactAddress ? 5 : 2;
  const mapUrl = `https://www.openstreetmap.org/?mlat=${listing.latitude.toFixed(precision)}&mlon=${listing.longitude.toFixed(precision)}#map=${listing.showExactAddress ? 16 : 13}/${listing.latitude.toFixed(precision)}/${listing.longitude.toFixed(precision)}`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <nav className="mb-6 flex items-center gap-1 text-sm text-sand-500">
        <Link href="/classes" className="hover:text-sand-800">
          Classes
        </Link>
        {category && (
          <>
            <ChevronRight className="size-4 text-sand-400" />
            <Link href={`/classes?category=${category.slug}`} className="hover:text-sand-800">
              {category.label}
            </Link>
          </>
        )}
      </nav>

      {isOwner && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-100 bg-brand-50 p-4 text-sm">
          <span>
            This is your listing{!listing.published && " — it is currently unpublished and only visible to you"}.
          </span>
          <Link href={`/dashboard/listings/${listing.id}/edit`} className="btn-secondary px-3 py-1.5">
            Edit listing
          </Link>
        </div>
      )}

      <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
        <article>
          {cover ? (
            <div className="grid gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imageUrl(cover)} alt={listing.title} className="aspect-[16/9] w-full rounded-3xl object-cover" />
              {rest.length > 0 && (
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                  {rest.map((k) => (
                    <a key={k} href={imageUrl(k)} target="_blank" rel="noreferrer">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={imageUrl(k)} alt="" className="aspect-square w-full rounded-xl object-cover hover:opacity-90" loading="lazy" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <ListingPlaceholder slug={listing.category} className="aspect-[16/9] rounded-3xl" iconSize="size-16" />
          )}

          <div className="mt-8">
            {category && (
              <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold" style={{ background: tone.tint, color: tone.ink }}>
                <CategoryIcon slug={category.slug} className="size-3.5" strokeWidth={2} />
                {category.label}
              </span>
            )}
            <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{listing.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sand-500">
              <span>Offered by {listing.owner.name}</span>
              <a href="#reviews" className="inline-flex items-center gap-1.5 text-sm hover:text-brand-700">
                {summary.average !== null ? (
                  <>
                    <Stars value={summary.average} />
                    <span className="font-semibold text-sand-900">{summary.average.toFixed(1)}</span>
                    <span>
                      ({summary.count} review{summary.count === 1 ? "" : "s"})
                    </span>
                  </>
                ) : (
                  <span className="underline decoration-sand-300 underline-offset-4">No reviews yet</span>
                )}
              </a>
            </div>
          </div>

          <dl className="mt-8 grid gap-5 rounded-2xl border border-sand-200 bg-cream p-5 sm:grid-cols-2">
            <Detail icon={<Tag />} label="Price" value={formatPrice(listing)} />
            <Detail
              icon={<MapPin />}
              label="Location"
              value={
                <a href={mapUrl} target="_blank" rel="noreferrer" className="text-brand-600 hover:underline">
                  {location}
                </a>
              }
            />
            {listing.schedule && <Detail icon={<CalendarClock />} label="Schedule" value={listing.schedule} />}
            {listing.level && <Detail icon={<GraduationCap />} label="Level / ages" value={listing.level} />}
          </dl>

          <div className="mt-10">
            <h2 className="text-xl font-bold tracking-tight">About this class</h2>
            <div className="mt-3 leading-relaxed whitespace-pre-line text-sand-700">{listing.description}</div>
          </div>

          <ReviewsSection
            listingId={listing.id}
            reviews={reviews}
            summary={summary}
            viewer={session ? { id: session.user.id } : null}
            isOwner={isOwner}
          />
        </article>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card overflow-hidden">
            <div className="h-1.5 bg-gradient-to-r from-brand-400 via-brand-600 to-brand-800" />
            <div className="p-5">
              <h2 className="font-semibold">Contact {listing.owner.name.split(" ")[0]}</h2>
              <p className="mt-1 mb-4 text-sm text-sand-500">Ask about availability, trial classes or anything else.</p>
              {isOwner ? (
                <p className="text-sm text-sand-500">Messages from visitors will arrive in your email inbox.</p>
              ) : (
                <ContactForm listingId={listing.id} defaultName={session?.user.name} defaultEmail={session?.user.email} />
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Detail({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 [&>svg]:size-5">{icon}</span>
      <div>
        <dt className="text-xs font-medium tracking-wide text-sand-500 uppercase">{label}</dt>
        <dd className="mt-0.5 text-sm font-medium text-sand-900">{value}</dd>
      </div>
    </div>
  );
}
