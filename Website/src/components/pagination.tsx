import Link from "next/link";

export function Pagination({
  page,
  pageCount,
  params,
}: {
  page: number;
  pageCount: number;
  params: Record<string, string | undefined>;
}) {
  if (pageCount <= 1) return null;

  const href = (p: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v && k !== "page") sp.set(k, v);
    if (p > 1) sp.set("page", String(p));
    const qs = sp.toString();
    return `/classes${qs ? `?${qs}` : ""}`;
  };

  return (
    <nav className="mt-10 flex items-center justify-center gap-3" aria-label="Pagination">
      {page > 1 ? (
        <Link href={href(page - 1)} className="btn-secondary">
          ← Previous
        </Link>
      ) : (
        <span className="btn-secondary pointer-events-none opacity-50">← Previous</span>
      )}
      <span className="text-sm text-sand-500">
        Page {page} of {pageCount}
      </span>
      {page < pageCount ? (
        <Link href={href(page + 1)} className="btn-secondary">
          Next →
        </Link>
      ) : (
        <span className="btn-secondary pointer-events-none opacity-50">Next →</span>
      )}
    </nav>
  );
}
