import type { Listing } from "@/db/schema";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function formatPrice(listing: Pick<Listing, "priceCents" | "priceUnit">) {
  if (listing.priceCents === null) return "Contact for price";
  if (listing.priceCents === 0) return "Free";
  const amount = currency.format(listing.priceCents / 100).replace(/\.00$/, "");
  return listing.priceUnit ? `${amount} / ${listing.priceUnit}` : amount;
}

export function formatLocation(
  listing: Pick<Listing, "addressLine" | "city" | "region" | "postalCode" | "country" | "showExactAddress">,
  { exact = false } = {},
) {
  const parts =
    exact && listing.showExactAddress
      ? [listing.addressLine, listing.city, listing.region, listing.postalCode]
      : [listing.city, listing.region];
  return parts.filter(Boolean).join(", ");
}

export function formatDistance(km: number | null | undefined) {
  if (km === null || km === undefined) return null;
  if (km < 1) return "< 1 km away";
  return `${km < 10 ? km.toFixed(1) : Math.round(km)} km away`;
}
