"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { listing, review } from "@/db/schema";
import { getSession } from "@/lib/session";
import { fieldErrors, reviewSchema, type FieldErrors } from "@/lib/validation";

export type ReviewFormState = { ok?: boolean; errors?: FieldErrors; message?: string } | undefined;

function refresh(listingId: string) {
  revalidatePath(`/classes/${listingId}`);
  revalidatePath("/classes");
}

/** Create the signed-in user's review for a listing, or update it if they already wrote one. */
export async function submitReview(_prev: ReviewFormState, formData: FormData): Promise<ReviewFormState> {
  const session = await getSession();
  if (!session) return { message: "Please sign in to leave a review." };

  const parsed = reviewSchema.safeParse({
    listingId: formData.get("listingId"),
    rating: formData.get("rating") ?? 0,
    comment: formData.get("comment") ?? "",
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const { listingId, rating, comment } = parsed.data;

  const target = await db.query.listing.findFirst({
    where: and(eq(listing.id, listingId), eq(listing.published, true)),
    columns: { id: true, userId: true },
  });
  if (!target) return { message: "This class is no longer available." };
  if (target.userId === session.user.id) return { message: "You can't review your own class." };

  await db
    .insert(review)
    .values({ listingId, userId: session.user.id, rating, comment })
    .onConflictDoUpdate({
      target: [review.listingId, review.userId],
      set: { rating, comment, updatedAt: new Date() },
    });

  refresh(listingId);
  return { ok: true };
}

export async function deleteReview(listingId: string) {
  const session = await getSession();
  if (!session) return;
  await db.delete(review).where(and(eq(review.listingId, listingId), eq(review.userId, session.user.id)));
  refresh(listingId);
}
