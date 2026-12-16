"use client";

import Link from "next/link";
import { useTransition } from "react";
import { deleteListing, setListingPublished } from "@/app/actions/listings";

export function ListingRowActions({ id, published, title }: { id: string; published: boolean; title: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link href={`/dashboard/listings/${id}/edit`} className="btn-secondary px-3 py-1.5">
        Edit
      </Link>
      <button
        type="button"
        disabled={pending}
        onClick={() => startTransition(() => setListingPublished(id, !published))}
        className="btn-secondary px-3 py-1.5"
      >
        {published ? "Unpublish" : "Publish"}
      </button>
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (confirm(`Delete "${title}"? This can't be undone.`)) startTransition(() => deleteListing(id));
        }}
        className="btn-danger px-3 py-1.5"
      >
        Delete
      </button>
    </div>
  );
}
