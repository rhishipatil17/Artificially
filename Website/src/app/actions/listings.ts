"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { listing, type Listing } from "@/db/schema";
import { geocode } from "@/lib/geocode";
import { deleteObjects } from "@/lib/r2";
import { requireUser } from "@/lib/session";
import { fieldErrors, listingSchema, type FieldErrors, type ListingInput } from "@/lib/validation";

export type ListingFormState = { errors?: FieldErrors; message?: string } | undefined;

function parseForm(formData: FormData) {
  return listingSchema.safeParse({
    title: formData.get("title") ?? "",
    description: formData.get("description") ?? "",
    category: formData.get("category") ?? "",
    pricing: formData.get("pricing") ?? "contact",
    price: formData.get("price") ?? "",
    priceUnit: formData.get("priceUnit") ?? "",
    schedule: formData.get("schedule") ?? "",
    level: formData.get("level") ?? "",
    addressLine: formData.get("addressLine") ?? "",
    city: formData.get("city") ?? "",
    region: formData.get("region") ?? "",
    postalCode: formData.get("postalCode") ?? "",
    country: formData.get("country") ?? "",
    showExactAddress: formData.get("showExactAddress") === "on",
    published: formData.get("published") === "on",
    imageKeys: formData.getAll("imageKeys").map(String),
  });
}

function priceFields(input: ListingInput) {
  if (input.pricing === "free") return { priceCents: 0, priceUnit: null };
  if (input.pricing === "contact") return { priceCents: null, priceUnit: null };
  return { priceCents: Math.round(Number(input.price) * 100), priceUnit: input.priceUnit };
}

function addressKey(a: Pick<ListingInput, "addressLine" | "city" | "region" | "postalCode" | "country">) {
  return [a.addressLine, a.city, a.region, a.postalCode, a.country].filter(Boolean).join(", ");
}

/** Geocode the full address, falling back to just the city if the street can't be found. */
async function locate(input: ListingInput) {
  try {
    const exact = await geocode(addressKey(input));
    if (exact) return exact;
    if (input.addressLine || input.postalCode) {
      return await geocode([input.city, input.region, input.country].filter(Boolean).join(", "));
    }
  } catch (err) {
    console.error("[listing] geocoding failed", err);
  }
  return null;
}

function ownImagesOnly(keys: string[], userId: string) {
  return keys.every((k) => k.startsWith(`listings/${userId}/`));
}

export async function createListing(_prev: ListingFormState, formData: FormData): Promise<ListingFormState> {
  const user = await requireUser("/dashboard/listings/new");
  const parsed = parseForm(formData);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), message: "Please fix the highlighted fields." };
  const input = parsed.data;

  if (!ownImagesOnly(input.imageKeys, user.id)) return { message: "Invalid image upload. Please try again." };

  const point = await locate(input);
  if (!point) {
    return {
      errors: { city: "We couldn't find this location. Check the city, postal code and country." },
      message: "We couldn't find that address on the map.",
    };
  }

  const [created] = await db
    .insert(listing)
    .values({
      userId: user.id,
      title: input.title,
      description: input.description,
      category: input.category,
      ...priceFields(input),
      schedule: input.schedule,
      level: input.level,
      addressLine: input.addressLine,
      city: input.city,
      region: input.region,
      postalCode: input.postalCode,
      country: input.country,
      showExactAddress: input.showExactAddress,
      latitude: point.latitude,
      longitude: point.longitude,
      imageKeys: input.imageKeys,
      published: input.published,
    })
    .returning({ id: listing.id });

  revalidatePath("/");
  revalidatePath("/classes");
  redirect(`/classes/${created.id}`);
}

async function getOwnedListing(id: string, userId: string): Promise<Listing | undefined> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return undefined;
  return db.query.listing.findFirst({ where: and(eq(listing.id, id), eq(listing.userId, userId)) });
}

export async function updateListing(id: string, _prev: ListingFormState, formData: FormData): Promise<ListingFormState> {
  const user = await requireUser(`/dashboard/listings/${id}/edit`);
  const existing = await getOwnedListing(id, user.id);
  if (!existing) return { message: "Listing not found." };

  const parsed = parseForm(formData);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), message: "Please fix the highlighted fields." };
  const input = parsed.data;

  // Keep images that were already on the listing; new ones must be the user's own uploads.
  const newKeys = input.imageKeys.filter((k) => !existing.imageKeys.includes(k));
  if (!ownImagesOnly(newKeys, user.id)) return { message: "Invalid image upload. Please try again." };

  let coords = { latitude: existing.latitude, longitude: existing.longitude };
  if (addressKey(input) !== addressKey(existing)) {
    const point = await locate(input);
    if (!point) {
      return {
        errors: { city: "We couldn't find this location. Check the city, postal code and country." },
        message: "We couldn't find that address on the map.",
      };
    }
    coords = { latitude: point.latitude, longitude: point.longitude };
  }

  await db
    .update(listing)
    .set({
      title: input.title,
      description: input.description,
      category: input.category,
      ...priceFields(input),
      schedule: input.schedule,
      level: input.level,
      addressLine: input.addressLine,
      city: input.city,
      region: input.region,
      postalCode: input.postalCode,
      country: input.country,
      showExactAddress: input.showExactAddress,
      ...coords,
      imageKeys: input.imageKeys,
      published: input.published,
    })
    .where(and(eq(listing.id, id), eq(listing.userId, user.id)));

  const removed = existing.imageKeys.filter((k) => !input.imageKeys.includes(k));
  await deleteObjects(removed);

  revalidatePath("/");
  revalidatePath("/classes");
  revalidatePath(`/classes/${id}`);
  redirect(`/classes/${id}`);
}

export async function deleteListing(id: string) {
  const user = await requireUser();
  const existing = await getOwnedListing(id, user.id);
  if (!existing) return;

  await db.delete(listing).where(and(eq(listing.id, id), eq(listing.userId, user.id)));
  await deleteObjects(existing.imageKeys);

  revalidatePath("/");
  revalidatePath("/classes");
  revalidatePath("/dashboard");
}

export async function setListingPublished(id: string, published: boolean) {
  const user = await requireUser();
  await db
    .update(listing)
    .set({ published })
    .where(and(eq(listing.id, id), eq(listing.userId, user.id)));

  revalidatePath("/");
  revalidatePath("/classes");
  revalidatePath(`/classes/${id}`);
  revalidatePath("/dashboard");
}
