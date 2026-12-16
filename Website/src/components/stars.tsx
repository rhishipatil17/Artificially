import { Star } from "lucide-react";

/** Read-only star rating. Supports fractions (e.g. 4.3 shows 4 full stars and 30% of the fifth). */
export function Stars({ value, className = "size-4", label = true }: { value: number; className?: string; label?: boolean }) {
  return (
    <span className="inline-flex items-center gap-0.5" role={label ? "img" : undefined} aria-label={label ? `${value.toFixed(1)} out of 5 stars` : undefined}>
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, value - i));
        return (
          <span key={i} className="relative inline-block" aria-hidden="true">
            <Star className={`${className} text-sand-300`} strokeWidth={1.5} />
            {fill > 0 && (
              <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
                <Star className={`${className} fill-amber-500 text-amber-500`} strokeWidth={1.5} />
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}

/** Compact "★ 4.6 (12)" line used on listing cards. */
export function RatingInline({ average, count }: { average: number | null; count: number }) {
  if (!count || average === null) {
    return <span className="inline-flex items-center gap-1 text-xs font-medium text-sand-500">No reviews yet</span>;
  }
  return (
    <span className="inline-flex items-center gap-1 text-sm">
      <Star className="size-4 fill-amber-500 text-amber-500" aria-hidden="true" />
      <span className="font-semibold text-sand-900">{average.toFixed(1)}</span>
      <span className="text-sand-500">({count})</span>
    </span>
  );
}
