/** Public URL for an R2 object key. Safe to use on client and server. */
export function imageUrl(key: string) {
  const base = (process.env.NEXT_PUBLIC_R2_PUBLIC_URL ?? "").replace(/\/$/, "");
  return `${base}/${key}`;
}
