export const site = {
  name: "Class Finder",
  tagline: "Find fitness, music, study and hobby classes near you.",
  /** Distance options offered in search, in kilometres. */
  radiusOptionsKm: [5, 10, 25, 50, 100],
  defaultRadiusKm: 25,
  pageSize: 12,
  maxImages: 6,
  maxImageBytes: 5 * 1024 * 1024,
  allowedImageTypes: ["image/jpeg", "image/png", "image/webp"] as const,
};

export function appUrl(path = "") {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
  return `${base.replace(/\/$/, "")}${path}`;
}
