import {
  BookOpen,
  ChefHat,
  Dumbbell,
  Flower2,
  Guitar,
  HandFist,
  Laptop,
  Languages,
  type LucideIcon,
  Music2,
  Palette,
  Sparkles,
  Volleyball,
} from "lucide-react";
import { getCategory, type CategoryTone } from "@/lib/categories";

const icons: Record<string, LucideIcon> = {
  fitness: Dumbbell,
  "yoga-pilates": Flower2,
  dance: Music2,
  "martial-arts": HandFist,
  sports: Volleyball,
  music: Guitar,
  study: BookOpen,
  languages: Languages,
  art: Palette,
  cooking: ChefHat,
  technology: Laptop,
  other: Sparkles,
};

/** Warm colour families: light/dark gradient stops, icon colour and a soft tint. */
export const tones: Record<CategoryTone, { from: string; to: string; ink: string; tint: string }> = {
  caramel: { from: "#f3e4cf", to: "#e2c29b", ink: "#84552b", tint: "#f8eedf" },
  terracotta: { from: "#f6dfd2", to: "#e6b196", ink: "#9c4a2a", tint: "#fbece4" },
  sage: { from: "#ebe9d8", to: "#cfcaa5", ink: "#5f6234", tint: "#f3f2e7" },
  cocoa: { from: "#ecdfd5", to: "#cdb09b", ink: "#5c3a22", tint: "#f5ede7" },
  honey: { from: "#f8ebcc", to: "#e9cd8a", ink: "#8a5e10", tint: "#fbf3df" },
};

export function categoryTone(slug: string | null | undefined) {
  return tones[getCategory(slug)?.tone ?? "caramel"];
}

export function CategoryIcon({ slug, className, strokeWidth = 1.75 }: { slug: string | null | undefined; className?: string; strokeWidth?: number }) {
  const Icon = icons[slug ?? ""] ?? Sparkles;
  return <Icon className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}

/** Icon in a softly tinted circle, coloured by the category's tone. */
export function CategoryBadgeIcon({ slug, size = "md" }: { slug: string; size?: "sm" | "md" | "lg" }) {
  const tone = categoryTone(slug);
  const dims = { sm: "size-9 [&>svg]:size-4.5", md: "size-12 [&>svg]:size-6", lg: "size-16 [&>svg]:size-8" }[size];
  return (
    <span className={`grid shrink-0 place-items-center rounded-2xl ${dims}`} style={{ background: tone.tint, color: tone.ink }}>
      <CategoryIcon slug={slug} />
    </span>
  );
}

/**
 * Stand-in artwork for a listing without photos: a warm gradient with a dotted
 * pattern, soft rings and the category icon.
 */
export function ListingPlaceholder({ slug, className = "", iconSize = "size-12" }: { slug: string; className?: string; iconSize?: string }) {
  const tone = categoryTone(slug);
  const patternId = `dots-${slug}`;
  return (
    <div
      className={`relative isolate grid place-items-center overflow-hidden ${className}`}
      style={{ background: `linear-gradient(135deg, ${tone.from}, ${tone.to})`, color: tone.ink }}
    >
      <svg className="absolute inset-0 -z-10 size-full opacity-40" aria-hidden="true">
        <defs>
          <pattern id={patternId} width="18" height="18" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.4" fill="currentColor" opacity="0.35" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
      <svg className="absolute -right-10 -bottom-12 -z-10 size-56 opacity-30" viewBox="0 0 200 200" aria-hidden="true">
        <circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="100" cy="100" r="66" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="4 8" />
        <circle cx="100" cy="100" r="36" fill="currentColor" opacity="0.25" />
      </svg>
      <span className="grid place-items-center rounded-full bg-cream/70 p-5 shadow-sm ring-8 ring-cream/25 backdrop-blur-sm">
        <CategoryIcon slug={slug} className={iconSize} strokeWidth={1.5} />
      </span>
    </div>
  );
}
