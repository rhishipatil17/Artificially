"use client";

import { useRef, useState } from "react";
import { imageUrl } from "@/lib/images";
import { site } from "@/lib/site";

type Upload = { id: string; name: string; error?: string };

/**
 * Uploads photos straight from the browser to Cloudflare R2 using presigned
 * URLs from /api/uploads, and keeps their keys in hidden form inputs.
 */
export function ImageUploader({ initialKeys = [] }: { initialKeys?: string[] }) {
  const [keys, setKeys] = useState<string[]>(initialKeys);
  const [uploads, setUploads] = useState<Upload[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const remaining = site.maxImages - keys.length - uploads.filter((u) => !u.error).length;

  async function uploadOne(file: File) {
    const id = crypto.randomUUID();
    setUploads((u) => [...u, { id, name: file.name }]);
    try {
      const res = await fetch("/api/uploads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contentType: file.type, size: file.size }),
      });
      const data = (await res.json()) as { key?: string; uploadUrl?: string; error?: string };
      if (!res.ok || !data.key || !data.uploadUrl) throw new Error(data.error ?? "Upload failed");

      const put = await fetch(data.uploadUrl, { method: "PUT", headers: { "Content-Type": file.type }, body: file });
      if (!put.ok) throw new Error("Upload failed. Check the R2 bucket CORS settings.");

      setKeys((k) => [...k, data.key!]);
      setUploads((u) => u.filter((x) => x.id !== id));
    } catch (err) {
      setUploads((u) => u.map((x) => (x.id === id ? { ...x, error: (err as Error).message } : x)));
    }
  }

  function onFiles(files: FileList | null) {
    if (!files) return;
    Array.from(files)
      .slice(0, Math.max(0, remaining))
      .forEach((f) => void uploadOne(f));
    if (inputRef.current) inputRef.current.value = "";
  }

  const isUploading = uploads.some((u) => !u.error);

  return (
    <div>
      {keys.map((k) => (
        <input key={k} type="hidden" name="imageKeys" value={k} />
      ))}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {keys.map((k, i) => (
          <div key={k} className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-sand-200 bg-sand-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imageUrl(k)} alt="" className="size-full object-cover" />
            {i === 0 && (
              <span className="absolute top-2 left-2 rounded-full bg-brand-600 px-2 py-0.5 text-xs font-semibold text-white">Cover</span>
            )}
            <div className="absolute inset-x-0 bottom-0 flex justify-end gap-1 bg-gradient-to-t from-black/60 p-2 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
              {i > 0 && (
                <button
                  type="button"
                  onClick={() => setKeys((ks) => [k, ...ks.filter((x) => x !== k)])}
                  className="rounded-md bg-cream/90 px-2 py-1 text-xs font-medium"
                >
                  Make cover
                </button>
              )}
              <button
                type="button"
                onClick={() => setKeys((ks) => ks.filter((x) => x !== k))}
                className="rounded-md bg-cream/90 px-2 py-1 text-xs font-medium text-red-600"
              >
                Remove
              </button>
            </div>
          </div>
        ))}

        {uploads.map((u) => (
          <div
            key={u.id}
            className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-sand-300 p-3 text-center text-xs text-sand-500"
          >
            {u.error ? (
              <>
                <span className="text-red-600">{u.error}</span>
                <button type="button" onClick={() => setUploads((x) => x.filter((y) => y.id !== u.id))} className="underline">
                  Dismiss
                </button>
              </>
            ) : (
              <>
                <span className="size-5 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
                <span className="line-clamp-1">{u.name}</span>
              </>
            )}
          </div>
        ))}

        {remaining > 0 && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex aspect-[4/3] flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-sand-300 text-sm text-sand-500 hover:border-brand-500 hover:text-brand-600"
          >
            <span className="text-2xl">+</span>
            Add photos
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={site.allowedImageTypes.join(",")}
        multiple
        className="hidden"
        onChange={(e) => onFiles(e.target.files)}
      />
      <p className="mt-2 text-xs text-sand-500">
        Up to {site.maxImages} photos, JPEG/PNG/WebP, {site.maxImageBytes / 1024 / 1024} MB each. The first photo is the cover.
        {isUploading && " Uploading…"}
      </p>
      {/* Lets the parent form disable submit while uploads are in flight. */}
      {isUploading && <span hidden data-uploading />}
    </div>
  );
}
