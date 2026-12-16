import type { Metadata } from "next";
import { createListing } from "@/app/actions/listings";
import { ListingForm } from "@/components/listing-form";

export const metadata: Metadata = { title: "New listing" };

export default function NewListingPage() {
  return (
    <>
      <h1 className="text-2xl font-bold">List a class</h1>
      <p className="mt-1 mb-8 text-sm text-sand-500">Tell people what you teach, where and when.</p>
      <ListingForm action={createListing} submitLabel="Publish listing" />
    </>
  );
}
