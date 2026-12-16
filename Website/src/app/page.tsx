import { ArrowRight, MapPin, MessageCircle, Search, Star } from "lucide-react";
import Link from "next/link";
import { CategoryBadgeIcon } from "@/components/category-icon";
import { HeroArt } from "@/components/hero-art";
import { SearchForm } from "@/components/search-form";
import { categories } from "@/lib/categories";
import { site } from "@/lib/site";

const steps = [
  { icon: Search, title: "Search nearby", text: "Pick a type of class and how far you're happy to travel." },
  { icon: Star, title: "Compare & read reviews", text: "See schedules, prices and what other students say." },
  { icon: MessageCircle, title: "Message the teacher", text: "Ask about a trial class. Replies arrive in your inbox." },
];

export default function HomePage() {
  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="relative isolate overflow-hidden bg-gradient-to-b from-brand-100 via-sand-100 to-sand-50">
        {/* decorative background */}
        <div className="absolute -top-32 -left-32 -z-10 size-[28rem] rounded-full bg-brand-200/60 blur-3xl" aria-hidden="true" />
        <div className="absolute top-40 -right-40 -z-10 size-[32rem] rounded-full bg-[#e6b196]/30 blur-3xl" aria-hidden="true" />
        <svg className="absolute inset-0 -z-10 size-full text-brand-700 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]" aria-hidden="true">
          <defs>
            <pattern id="hero-dots" width="22" height="22" patternUnits="userSpaceOnUse">
              <circle cx="1.5" cy="1.5" r="1.3" fill="currentColor" opacity="0.18" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#hero-dots)" />
        </svg>

        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-14 pb-10 sm:pt-20 lg:grid-cols-[1.05fr_1fr] lg:gap-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cream/80 px-3 py-1 text-xs font-semibold text-brand-700 shadow-sm ring-1 ring-brand-200">
              <MapPin className="size-3.5" /> Local classes, near you
            </span>
            <h1 className="mt-5 text-4xl font-bold tracking-tight text-sand-900 sm:text-6xl">
              Find a class you&apos;ll{" "}
              <span className="relative whitespace-nowrap text-brand-600">
                love
                <svg viewBox="0 0 120 16" className="absolute -bottom-2 left-0 h-3 w-full text-brand-300" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M2 11 C 30 3, 60 3, 118 9" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
                </svg>
              </span>
              , close to home.
            </h1>
            <p className="mt-5 max-w-lg text-lg text-sand-600">{site.tagline}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/classes" className="btn-primary px-5 py-3">
                Browse classes <ArrowRight className="size-4" />
              </Link>
              <Link href="/dashboard/listings/new" className="btn-secondary px-5 py-3">
                List your class
              </Link>
            </div>
          </div>
          <HeroArt />
        </div>

        <div className="mx-auto max-w-6xl px-4 pb-14">
          <SearchForm />
        </div>
      </section>

      {/* ---------- Categories ---------- */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Browse by type</h2>
            <p className="mt-1 text-sand-500">From morning yoga to weekend coding clubs.</p>
          </div>
          <Link href="/classes" className="hidden items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700 sm:inline-flex">
            All classes <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/classes?category=${c.slug}`}
              className="group card flex items-center gap-3 p-3.5 transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
            >
              <CategoryBadgeIcon slug={c.slug} />
              <span className="text-sm font-semibold text-sand-800 group-hover:text-brand-700">{c.label}</span>
              <ArrowRight className="ml-auto size-4 -translate-x-1 text-brand-400 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section className="mx-auto max-w-6xl px-4 pb-20">
        <div className="relative overflow-hidden rounded-3xl bg-brand-800 px-6 py-12 text-brand-50 sm:px-12">
          <svg className="absolute -top-24 -right-24 size-80 text-brand-600/40" viewBox="0 0 200 200" aria-hidden="true">
            <circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="3 9" strokeLinecap="round" />
            <circle cx="100" cy="100" r="64" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="3 9" strokeLinecap="round" />
            <circle cx="100" cy="100" r="32" fill="currentColor" />
          </svg>
          <h2 className="relative text-2xl font-bold tracking-tight text-white">How it works</h2>
          <ol className="relative mt-8 grid gap-8 sm:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="relative">
                {i < steps.length - 1 && (
                  <span className="absolute top-6 left-16 hidden h-px w-[calc(100%-4rem)] border-t-2 border-dashed border-brand-500/60 sm:block" aria-hidden="true" />
                )}
                <span className="relative grid size-12 place-items-center rounded-2xl bg-brand-600 text-white shadow-lg ring-4 ring-brand-700">
                  <s.icon className="size-5.5" />
                </span>
                <p className="mt-4 text-xs font-semibold tracking-widest text-brand-300 uppercase">Step {i + 1}</p>
                <h3 className="mt-1 font-semibold text-white">{s.title}</h3>
                <p className="mt-1 text-sm text-brand-200">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
