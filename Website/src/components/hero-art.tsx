import { MapPin, Navigation } from "lucide-react";
import { CategoryBadgeIcon } from "./category-icon";

/** Floating class "cards" placed around the search centre. Positions are % of the art box. */
const bubbles = [
  { slug: "yoga-pilates", title: "Sunrise Yoga", meta: "1.2 km", style: { top: "6%", left: "8%" }, delay: "0s" },
  { slug: "music", title: "Guitar Basics", meta: "3 km", style: { top: "18%", right: "0%" }, delay: "1.2s" },
  { slug: "fitness", title: "Park Bootcamp", meta: "2 km", style: { bottom: "20%", left: "0%" }, delay: "2.4s" },
  { slug: "languages", title: "Spanish Circle", meta: "4 km", style: { bottom: "4%", right: "8%" }, delay: "0.6s" },
] as const;

const dots = [
  { slug: "art", style: { top: "44%", left: "2%" }, delay: "1.8s" },
  { slug: "study", style: { bottom: "6%", left: "26%" }, delay: "3s" },
  { slug: "cooking", style: { bottom: "34%", right: "2%" }, delay: "2s" },
] as const;

/**
 * Hero illustration: a "near you" radar. Dashed distance rings around a pin,
 * with nearby classes floating on the rings.
 */
export function HeroArt() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[480px] select-none" aria-hidden="true">
      {/* rings */}
      <svg viewBox="0 0 400 400" className="absolute inset-0 size-full text-brand-600">
        <defs>
          <radialGradient id="hero-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#e3c7a6" stopOpacity="0.9" />
            <stop offset="60%" stopColor="#f1e3d1" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#f8f3eb" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="hero-sweep" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.18" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        <circle cx="200" cy="200" r="196" fill="url(#hero-glow)" />
        <circle cx="200" cy="200" r="180" fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1.5" strokeDasharray="2 7" strokeLinecap="round" />
        <circle cx="200" cy="200" r="128" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" strokeDasharray="2 7" strokeLinecap="round" />
        <circle cx="200" cy="200" r="76" fill="none" stroke="currentColor" strokeOpacity="0.32" strokeWidth="1.5" strokeDasharray="2 7" strokeLinecap="round" />
        <line x1="200" y1="10" x2="200" y2="390" stroke="currentColor" strokeOpacity="0.07" />
        <line x1="10" y1="200" x2="390" y2="200" stroke="currentColor" strokeOpacity="0.07" />
        {/* slow radar sweep */}
        <g className="origin-center animate-spin-slow" style={{ transformBox: "view-box" }}>
          <path d="M200 200 L200 20 A180 180 0 0 1 355.9 110 Z" fill="url(#hero-sweep)" />
        </g>
        {/* distance labels */}
        <g fill="currentColor" fillOpacity="0.45" fontSize="10" fontWeight="600" fontFamily="inherit">
          <text x="206" y="120">1 km</text>
          <text x="206" y="68">3 km</text>
          <text x="206" y="16">5 km</text>
        </g>
      </svg>

      {/* centre pin */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
        <span className="absolute inset-0 m-auto size-16 animate-ping-soft rounded-full bg-brand-500/40" />
        <span className="relative grid size-16 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-xl shadow-brand-700/30 ring-8 ring-cream">
          <MapPin className="size-7" strokeWidth={2} />
        </span>
      </div>

      {/* class cards */}
      {bubbles.map((b) => (
        <div
          key={b.slug}
          className="absolute flex animate-float items-center gap-2.5 rounded-2xl bg-cream/95 py-2 pr-4 pl-2 shadow-lg shadow-brand-900/10 ring-1 ring-sand-200 backdrop-blur"
          style={{ ...b.style, animationDelay: b.delay }}
        >
          <CategoryBadgeIcon slug={b.slug} size="sm" />
          <div className="leading-tight">
            <p className="text-xs font-semibold text-sand-900">{b.title}</p>
            <p className="mt-0.5 flex items-center gap-1 text-[11px] text-sand-500">
              <Navigation className="size-3 text-brand-500" /> {b.meta} away
            </p>
          </div>
        </div>
      ))}

      {/* small icon dots */}
      {dots.map((d) => (
        <div key={d.slug} className="absolute animate-float rounded-2xl shadow-md ring-4 ring-cream/80" style={{ ...d.style, animationDelay: d.delay }}>
          <CategoryBadgeIcon slug={d.slug} size="sm" />
        </div>
      ))}
    </div>
  );
}
