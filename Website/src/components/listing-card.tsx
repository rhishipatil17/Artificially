import { CalendarClock, MapPin } from "lucide-react";
import Link from "next/link";
import type { Listing } from "@/db/schema";
import { getCategory } from "@/lib/categories";
import { formatDistance, formatLocation, formatPrice } from "@/lib/format";
import { imageUrl } from "@/lib/images";
import { CategoryIcon, categoryTone, ListingPlaceholder } from "./category-icon";
import { RatingInline } from "./stars";

type Props = {
  listing: Listing & { avgRating?: number | null; reviewCount?: number };
  distanceKm?: number | null;
};

export function ListingCard({ listing, distanceKm }: Props) {
  const category = getCategory(listing.category);
  const tone = categoryTone(listing.category);
  const cover = listing.imageKeys[0];
  const distance = formatDistance(distanceKm);

  return (
    <Link
      href={`/classes/${listing.id}`}
      className="group card flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-900/10"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl(cover)} alt="" className="size-full object-cover transition duration-500 group-hover:scale-105" loading="lazy" />
        ) : (
          <ListingPlaceholder slug={listing.category} className="size-full transition duration-500 group-hover:scale-105" />
        )}
        {category && (
          <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-cream/95 py-1 pr-2.5 pl-2 text-xs font-semibold shadow-sm" style={{ color: tone.ink }}>
            <CategoryIcon slug={category.slug} className="size-3.5" strokeWidth={2} />
            {category.label}
          </span>
        )}
        {distance && (
          <span className="absolute top-3 right-3 rounded-full bg-sand-900/75 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">{distance}</span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="line-clamp-2 font-semibold text-sand-900 group-hover:text-brand-700">{listing.title}</h3>
        <RatingInline average={listing.avgRating ?? null} count={listing.reviewCount ?? 0} />
        <p className="flex items-center gap-1.5 text-sm text-sand-500">
          <MapPin className="size-3.5 shrink-0" /> {formatLocation(listing)}
        </p>
        {listing.schedule && (
          <p className="flex items-center gap-1.5 text-sm text-sand-500">
            <CalendarClock className="size-3.5 shrink-0" /> <span className="line-clamp-1">{listing.schedule}</span>
          </p>
        )}
        <p className="mt-auto border-t border-sand-100 pt-3 text-sm font-bold text-sand-900">{formatPrice(listing)}</p>
      </div>
    </Link>
  );
}
