"use client";

import { useState } from "react";
import { categories } from "@/lib/categories";
import { site } from "@/lib/site";

type Props = {
  defaults?: { q?: string; category?: string; location?: string; lat?: string; lng?: string; radius?: string };
  layout?: "hero" | "sidebar";
};

/** GET form that submits to /classes, so every search is a shareable URL. */
export function SearchForm({ defaults = {}, layout = "hero" }: Props) {
  const [location, setLocation] = useState(defaults.location ?? "");
  const [coords, setCoords] = useState<{ lat: string; lng: string } | null>(
    defaults.lat && defaults.lng ? { lat: defaults.lat, lng: defaults.lng } : null,
  );
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  function useMyLocation() {
    if (!navigator.geolocation) {
      setGeoError("Your browser doesn't support location.");
      return;
    }
    setLocating(true);
    setGeoError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude.toFixed(5), lng: pos.coords.longitude.toFixed(5) });
        setLocation("Current location");
        setLocating(false);
      },
      () => {
        setGeoError("Couldn't get your location. Type a city or postal code instead.");
        setLocating(false);
      },
      { timeout: 10000 },
    );
  }

  const hero = layout === "hero";

  return (
    <form action="/classes" method="get" className={hero ? "card grid gap-3 p-3 sm:grid-cols-[1.2fr_1fr_1fr_auto] sm:items-end sm:p-4" : "flex flex-col gap-4"}>
      <div>
        <label htmlFor="q" className={hero ? "sr-only" : "label"}>
          What
        </label>
        <input id="q" name="q" defaultValue={defaults.q} placeholder="Yoga, guitar, SAT prep…" className="input" />
      </div>

      <div>
        <label htmlFor="category" className={hero ? "sr-only" : "label"}>
          Type of class
        </label>
        <select id="category" name="category" defaultValue={defaults.category ?? ""} className="input">
          <option value="">All types</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="location" className={hero ? "sr-only" : "label"}>
          Where
        </label>
        <div className="relative">
          <input
            id="location"
            name="location"
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              setCoords(null);
            }}
            placeholder="City or postal code"
            className="input pr-10"
          />
          <button
            type="button"
            onClick={useMyLocation}
            disabled={locating}
            title="Use my location"
            aria-label="Use my location"
            className="absolute inset-y-0 right-0 grid w-10 place-items-center text-sand-400 hover:text-brand-600"
          >
            {locating ? (
              <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            ) : (
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="3" />
                <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
                <circle cx="12" cy="12" r="7" />
              </svg>
            )}
          </button>
        </div>
        {coords && (
          <>
            <input type="hidden" name="lat" value={coords.lat} />
            <input type="hidden" name="lng" value={coords.lng} />
          </>
        )}
        {geoError && <p className="field-error">{geoError}</p>}
      </div>

      {!hero && (
        <div>
          <label htmlFor="radius" className="label">
            Distance
          </label>
          <select id="radius" name="radius" defaultValue={defaults.radius ?? String(site.defaultRadiusKm)} className="input">
            {site.radiusOptionsKm.map((km) => (
              <option key={km} value={km}>
                Within {km} km
              </option>
            ))}
          </select>
        </div>
      )}

      <button type="submit" className="btn-primary">
        Search
      </button>
    </form>
  );
}
