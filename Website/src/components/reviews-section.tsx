import { MessageSquareQuote } from "lucide-react";
import Link from "next/link";
import type { ReviewSummary, ReviewWithAuthor } from "@/lib/listings";
import { ReviewForm } from "./review-form";
import { Stars } from "./stars";

type Props = {
  listingId: string;
  reviews: ReviewWithAuthor[];
  summary: ReviewSummary;
  viewer: { id: string } | null;
  isOwner: boolean;
};

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric" });

export function ReviewsSection({ listingId, reviews, summary, viewer, isOwner }: Props) {
  const mine = viewer ? reviews.find((r) => r.authorId === viewer.id) : undefined;

  return (
    <section id="reviews" className="mt-12 scroll-mt-24">
      <h2 className="text-xl font-bold tracking-tight">Reviews</h2>

      <div className="mt-5 grid gap-6 sm:grid-cols-[220px_1fr]">
        {/* summary */}
        <div className="card flex flex-col items-center justify-center p-5 text-center">
          {summary.average !== null ? (
            <>
              <p className="text-5xl font-bold tracking-tight text-sand-900">{summary.average.toFixed(1)}</p>
              <Stars value={summary.average} className="size-5" />
              <p className="mt-1 text-sm text-sand-500">
                {summary.count} review{summary.count === 1 ? "" : "s"}
              </p>
            </>
          ) : (
            <>
              <span className="grid size-14 place-items-center rounded-full bg-brand-50 text-brand-600">
                <MessageSquareQuote className="size-7" strokeWidth={1.5} />
              </span>
              <p className="mt-3 font-semibold">No reviews yet</p>
              <p className="text-sm text-sand-500">Be the first to share your experience.</p>
            </>
          )}
        </div>

        {/* distribution */}
        <div className="card flex flex-col justify-center gap-2 p-5">
          {[5, 4, 3, 2, 1].map((n) => {
            const count = summary.distribution[n - 1];
            const pct = summary.count ? (count / summary.count) * 100 : 0;
            return (
              <div key={n} className="flex items-center gap-3 text-sm">
                <span className="w-12 shrink-0 text-sand-600">{n} star</span>
                <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-sand-100">
                  <span className="block h-full rounded-full bg-gradient-to-r from-amber-400 to-amber-500" style={{ width: `${pct}%` }} />
                </span>
                <span className="w-6 shrink-0 text-right text-sand-500 tabular-nums">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* write / edit */}
      <div className="mt-6">
        {isOwner ? (
          <p className="rounded-2xl bg-sand-100 p-4 text-sm text-sand-600">Students can review your class here. You can&apos;t review your own listing.</p>
        ) : viewer ? (
          <ReviewForm listingId={listingId} existing={mine ? { rating: mine.rating, comment: mine.comment } : null} />
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-sand-300 p-4">
            <p className="text-sm text-sand-600">Taken this class? Share your experience with others.</p>
            <Link href={`/sign-in?next=${encodeURIComponent(`/classes/${listingId}#reviews`)}`} className="btn-primary px-3 py-1.5">
              Sign in to write a review
            </Link>
          </div>
        )}
      </div>

      {/* list */}
      {reviews.length > 0 && (
        <ul className="mt-6 flex flex-col gap-4">
          {reviews.map((r) => (
            <li key={r.id} className="card p-5">
              <div className="flex items-center gap-3">
                <Avatar name={r.authorName} image={r.authorImage} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">
                    {r.authorName}
                    {viewer?.id === r.authorId && <span className="ml-2 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700">You</span>}
                  </p>
                  <p className="text-xs text-sand-500">{dateFormat.format(r.createdAt)}</p>
                </div>
                <Stars value={r.rating} />
              </div>
              {r.comment && <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-sand-700">{r.comment}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Avatar({ name, image }: { name: string; image: string | null }) {
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" className="size-full object-cover" referrerPolicy="no-referrer" />
      ) : (
        initials
      )}
    </span>
  );
}
