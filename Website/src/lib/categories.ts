/**
 * Class categories. `tone` picks the warm colour family used for the category's
 * icon and photo placeholder (see src/components/category-icon.tsx).
 */
export const categories = [
  { slug: "fitness", label: "Fitness", tone: "terracotta" },
  { slug: "yoga-pilates", label: "Yoga & Pilates", tone: "sage" },
  { slug: "dance", label: "Dance", tone: "honey" },
  { slug: "martial-arts", label: "Martial Arts", tone: "cocoa" },
  { slug: "sports", label: "Sports", tone: "caramel" },
  { slug: "music", label: "Music", tone: "terracotta" },
  { slug: "study", label: "Study & Tutoring", tone: "cocoa" },
  { slug: "languages", label: "Languages", tone: "sage" },
  { slug: "art", label: "Art & Crafts", tone: "honey" },
  { slug: "cooking", label: "Cooking", tone: "caramel" },
  { slug: "technology", label: "Technology", tone: "cocoa" },
  { slug: "other", label: "Other", tone: "caramel" },
] as const;

export type CategorySlug = (typeof categories)[number]["slug"];
export type CategoryTone = (typeof categories)[number]["tone"];

export const categorySlugs = categories.map((c) => c.slug) as [CategorySlug, ...CategorySlug[]];

export function getCategory(slug: string | null | undefined) {
  return categories.find((c) => c.slug === slug);
}
