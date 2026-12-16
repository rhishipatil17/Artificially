/** Only allow same-site relative paths as post-login redirects. */
export function safeNext(value: string | string[] | null | undefined, fallback = "/dashboard") {
  const v = Array.isArray(value) ? value[0] : value;
  if (!v || !v.startsWith("/") || v.startsWith("//") || v.startsWith("/\\")) return fallback;
  return v;
}
