"use client";

import { Star } from "lucide-react";
import { useActionState, useEffect, useState, useTransition } from "react";
import { deleteReview, submitReview, type ReviewFormState } from "@/app/actions/reviews";

const labels = ["Poor", "Fair", "Good", "Very good", "Excellent"];

type Existing = { rating: number; comment: string | null } | null;

export function ReviewForm({ listingId, existing }: { listingId: string; existing: Existing }) {
  const [state, action, pending] = useActionState<ReviewFormState, FormData>(submitReview, undefined);
  const [rating, setRating] = useState(existing?.rating ?? 0);
  const [hover, setHover] = useState(0);
  const [editing, setEditing] = useState(!existing);
  const [deleting, startDelete] = useTransition();

  // Collapse back to the summary after a successful save.
  useEffect(() => {
    if (state?.ok) setEditing(false);
  }, [state]);

  if (existing && !editing) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-200 bg-brand-50 p-4">
        <p className="text-sm text-sand-700">
          {state?.ok ? "Thanks! Your review is posted." : "You've reviewed this class."}
        </p>
        <div className="flex gap-2">
          <button type="button" onClick={() => setEditing(true)} className="btn-secondary px-3 py-1.5">
            Edit review
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={() => {
              if (confirm("Delete your review?")) startDelete(() => deleteReview(listingId));
            }}
            className="btn-danger px-3 py-1.5"
          >
            Delete
          </button>
        </div>
      </div>
    );
  }

  const shown = hover || rating;
  const err = state?.errors ?? {};

  return (
    <form action={action} className="card flex flex-col gap-4 p-5">
      <input type="hidden" name="listingId" value={listingId} />
      <input type="hidden" name="rating" value={rating || ""} />
      <div>
        <p className="label">{existing ? "Update your rating" : "Rate this class"}</p>
        <div className="flex items-center gap-3">
          <div className="flex" onMouseLeave={() => setHover(0)} role="radiogroup" aria-label="Star rating">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={rating === n}
                aria-label={`${n} star${n > 1 ? "s" : ""}`}
                onClick={() => setRating(n)}
                onMouseEnter={() => setHover(n)}
                className="cursor-pointer rounded-md p-0.5 transition hover:scale-110 focus-visible:outline-2 focus-visible:outline-brand-600"
              >
                <Star className={`size-8 ${n <= shown ? "fill-amber-500 text-amber-500" : "text-sand-300"}`} strokeWidth={1.5} />
              </button>
            ))}
          </div>
          <span className="text-sm font-medium text-sand-600">{shown ? labels[shown - 1] : "Select"}</span>
        </div>
        {err.rating && <p className="field-error">{err.rating}</p>}
      </div>

      <div>
        <label htmlFor="review-comment" className="label">
          Your review <span className="font-normal text-sand-400">(optional)</span>
        </label>
        <textarea
          id="review-comment"
          name="comment"
          rows={4}
          maxLength={2000}
          defaultValue={existing?.comment ?? ""}
          placeholder="What did you enjoy? How was the teacher? Who would you recommend it to?"
          className="input"
          aria-invalid={!!err.comment}
        />
        {err.comment && <p className="field-error">{err.comment}</p>}
      </div>

      {state?.message && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{state.message}</p>}

      <div className="flex gap-2">
        <button type="submit" disabled={pending || !rating} className="btn-primary">
          {pending ? "Posting…" : existing ? "Save review" : "Post review"}
        </button>
        {existing && (
          <button type="button" onClick={() => setEditing(false)} className="btn-secondary">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
