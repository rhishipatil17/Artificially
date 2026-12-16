import type { Metadata } from "next";
import Link from "next/link";
import { ListingPlaceholder } from "@/components/category-icon";
import { ListingRowActions } from "@/components/listing-row-actions";
import { getCategory } from "@/lib/categories";
import { formatLocation, formatPrice } from "@/lib/format";
import { imageUrl } from "@/lib/images";
import { getUserListings } from "@/lib/listings";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "My listings" };

export default async function DashboardPage() {
  const user = await requireUser();
  const listings = await getUserListings(user.id);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">My listings</h1>
          <p className="mt-1 text-sm text-sand-500">Enquiries from visitors are emailed to {user.email}.</p>
        </div>
        <Link href="/dashboard/listings/new" className="btn-primary">
          + New listing
        </Link>
      </div>

      {listings.length === 0 ? (
        <div className="card mt-8 p-12 text-center">
          <p className="text-4xl">📋</p>
          <p className="mt-3 font-medium">You haven&apos;t listed any classes yet.</p>
          <p className="mt-1 text-sm text-sand-500">It only takes a couple of minutes.</p>
          <Link href="/dashboard/listings/new" className="btn-primary mt-5">
            Create your first listing
          </Link>
        </div>
      ) : (
        <ul className="mt-8 flex flex-col gap-4">
          {listings.map((l) => {
            const category = getCategory(l.category);
            return (
              <li key={l.id} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                <div className="aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl sm:w-36">
                  {l.imageKeys[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={imageUrl(l.imageKeys[0])} alt="" className="size-full object-cover" />
                  ) : (
                    <ListingPlaceholder slug={l.category} className="size-full" iconSize="size-6" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/classes/${l.id}`} className="truncate font-semibold hover:text-brand-700">
                      {l.title}
                    </Link>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        l.published ? "bg-green-50 text-green-700" : "bg-sand-100 text-sand-600"
                      }`}
                    >
                      {l.published ? "Published" : "Draft"}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-sand-500">
                    {category?.label} · {formatLocation(l)} · {formatPrice(l)}
                  </p>
                  <p className="mt-1 text-xs text-sand-400">Updated {l.updatedAt.toLocaleDateString("en-US", { dateStyle: "medium" })}</p>
                </div>
                <ListingRowActions id={l.id} published={l.published} title={l.title} />
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
