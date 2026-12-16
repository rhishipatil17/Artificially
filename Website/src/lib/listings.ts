import "server-only";
import { cache } from "react";
import { and, asc, between, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { listing, review, user, type Listing } from "@/db/schema";
import { getCategory } from "./categories";
import { geocode } from "./geocode";
import { site } from "./site";

export type SearchParams = {
  q?: string;
  category?: string;
  location?: string;
  lat?: string;
  lng?: string;
  radius?: string;
  page?: string;
};

export type ListingWithRating = Listing & { avgRating: number | null; reviewCount: number };

export type SearchResult = {
  listings: (ListingWithRating & { distanceKm: number | null })[];
  total: number;
  page: number;
  pageCount: number;
  /** The resolved search centre, when a location was given. */
  origin: { latitude: number; longitude: number; label: string } | null;
  radiusKm: number;
  locationNotFound: boolean;
};

const EARTH_RADIUS_KM = 6371;

// Correlated subqueries: rating summary for each listing row. Column names are written out
// in full because Drizzle leaves them unqualified here, which would make "id" ambiguous.
const avgRatingSql = sql<number | null>`(select avg(r.rating)::float from review r where r.listing_id = "listing"."id")`;
const reviewCountSql = sql<number>`(select count(*)::int from review r where r.listing_id = "listing"."id")`;

function escapeLike(value: string) {
  return value.replace(/[\\%_]/g, (c) => `\\${c}`);
}

export async function searchListings(params: SearchParams): Promise<SearchResult> {
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);
  const radiusKm = site.radiusOptionsKm.includes(Number(params.radius))
    ? Number(params.radius)
    : site.defaultRadiusKm;

  // Resolve the search centre: explicit coordinates ("use my location") win,
  // otherwise geocode the typed place name.
  let origin: SearchResult["origin"] = null;
  let locationNotFound = false;
  const lat = Number(params.lat);
  const lng = Number(params.lng);
  if (params.lat && params.lng && Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
    origin = { latitude: lat, longitude: lng, label: params.location?.trim() || "your location" };
  } else if (params.location?.trim()) {
    try {
      const point = await geocode(params.location);
      if (point) origin = { latitude: point.latitude, longitude: point.longitude, label: params.location.trim() };
      else locationNotFound = true;
    } catch (err) {
      console.error("[search] geocoding failed", err);
      locationNotFound = true;
    }
  }

  const filters: SQL[] = [eq(listing.published, true)];

  const category = getCategory(params.category);
  if (category) filters.push(eq(listing.category, category.slug));

  const q = params.q?.trim();
  if (q) {
    const pattern = `%${escapeLike(q)}%`;
    filters.push(or(ilike(listing.title, pattern), ilike(listing.description, pattern))!);
  }

  let distance: SQL<number> | null = null;
  if (origin) {
    // Cheap bounding-box prefilter (uses the lat/lng index), then exact great-circle distance.
    const latDelta = radiusKm / 111.32;
    const lngDelta = radiusKm / (111.32 * Math.max(Math.cos((origin.latitude * Math.PI) / 180), 0.01));
    filters.push(between(listing.latitude, origin.latitude - latDelta, origin.latitude + latDelta));
    filters.push(between(listing.longitude, origin.longitude - lngDelta, origin.longitude + lngDelta));

    distance = sql<number>`(${EARTH_RADIUS_KM} * acos(least(1, greatest(-1,
      cos(radians(${origin.latitude})) * cos(radians(${listing.latitude}))
      * cos(radians(${listing.longitude}) - radians(${origin.longitude}))
      + sin(radians(${origin.latitude})) * sin(radians(${listing.latitude}))
    ))))`;
    filters.push(sql`${distance} <= ${radiusKm}`);
  }

  const where = and(...filters);

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(listing)
    .where(where);

  const rows = await db
    .select({ listing, distanceKm: distance ?? sql<null>`null`, avgRating: avgRatingSql, reviewCount: reviewCountSql })
    .from(listing)
    .where(where)
    .orderBy(...(distance ? [asc(distance)] : []), desc(listing.createdAt))
    .limit(site.pageSize)
    .offset((page - 1) * site.pageSize);

  return {
    listings: rows.map((r) => ({
      ...r.listing,
      distanceKm: r.distanceKm === null ? null : Number(r.distanceKm),
      avgRating: r.avgRating === null ? null : Number(r.avgRating),
      reviewCount: Number(r.reviewCount),
    })),
    total: count,
    page,
    pageCount: Math.max(1, Math.ceil(count / site.pageSize)),
    origin,
    radiusKm,
    locationNotFound,
  };
}

/** Cached per request, so generateMetadata and the page share one query. */
export const getListingWithOwner = cache(async (id: string) => {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return undefined;
  return db.query.listing.findFirst({
    where: eq(listing.id, id),
    with: { owner: { columns: { id: true, name: true, image: true } } },
  });
});

export async function getUserListings(userId: string) {
  return db.query.listing.findMany({
    where: eq(listing.userId, userId),
    orderBy: desc(listing.updatedAt),
  });
}

export type ReviewWithAuthor = {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: Date;
  updatedAt: Date;
  authorId: string;
  authorName: string;
  authorImage: string | null;
};

export type ReviewSummary = {
  average: number | null;
  count: number;
  /** Number of reviews per star value, index 0 = 1 star … index 4 = 5 stars. */
  distribution: [number, number, number, number, number];
};

/** All reviews for a listing (newest first) plus a summary. */
export async function getListingReviews(listingId: string): Promise<{ reviews: ReviewWithAuthor[]; summary: ReviewSummary }> {
  const reviews = await db
    .select({
      id: review.id,
      rating: review.rating,
      comment: review.comment,
      createdAt: review.createdAt,
      updatedAt: review.updatedAt,
      authorId: user.id,
      authorName: user.name,
      authorImage: user.image,
    })
    .from(review)
    .innerJoin(user, eq(review.userId, user.id))
    .where(eq(review.listingId, listingId))
    .orderBy(desc(review.createdAt));

  const distribution: ReviewSummary["distribution"] = [0, 0, 0, 0, 0];
  let total = 0;
  for (const r of reviews) {
    distribution[r.rating - 1]++;
    total += r.rating;
  }
  return {
    reviews,
    summary: { average: reviews.length ? total / reviews.length : null, count: reviews.length, distribution },
  };
}
