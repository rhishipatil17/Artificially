import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <p className="text-5xl">🔍</p>
      <h1 className="mt-4 text-2xl font-bold">Page not found</h1>
      <p className="mt-2 text-sand-600">This class may have been removed, or the link is wrong.</p>
      <Link href="/classes" className="btn-primary mt-6">
        Browse classes
      </Link>
    </div>
  );
}
