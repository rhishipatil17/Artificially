import type { Metadata } from "next";
import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { updateListing } from "@/app/actions/listings";
import { ListingForm } from "@/components/listing-form";
import { db } from "@/db";
import { listing } from "@/db/schema";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Edit listing" };

export default async function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(`/dashboard/listings/${id}/edit`);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const existing = await db.query.listing.findFirst({ where: and(eq(listing.id, id), eq(listing.userId, user.id)) });
  if (!existing) notFound();

  return (
    <>
      <h1 className="text-2xl font-bold">Edit listing</h1>
      <p className="mt-1 mb-8 text-sm text-sand-500">{existing.title}</p>
      <ListingForm action={updateListing.bind(null, existing.id)} listing={existing} submitLabel="Save changes" />
    </>
  );
}
