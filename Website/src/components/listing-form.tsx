"use client";

import { useActionState, useState } from "react";
import type { ListingFormState } from "@/app/actions/listings";
import type { Listing } from "@/db/schema";
import { categories } from "@/lib/categories";
import { ImageUploader } from "./image-uploader";

type Props = {
  action: (state: ListingFormState, formData: FormData) => Promise<ListingFormState>;
  listing?: Listing;
  submitLabel: string;
};

function initialPricing(listing?: Listing) {
  if (!listing || listing.priceCents === null) return listing ? "contact" : "paid";
  return listing.priceCents === 0 ? "free" : "paid";
}

export function ListingForm({ action, listing, submitLabel }: Props) {
  const [state, formAction, pending] = useActionState<ListingFormState, FormData>(action, undefined);
  const [pricing, setPricing] = useState(initialPricing(listing));
  const err = state?.errors ?? {};

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    if (e.currentTarget.querySelector("[data-uploading]")) {
      e.preventDefault();
      alert("Please wait for your photos to finish uploading.");
    }
  }

  return (
    <form action={formAction} onSubmit={onSubmit} className="flex flex-col gap-8">
      <Section title="About the class">
        <Field id="title" label="Title" error={err.title}>
          <input
            id="title"
            name="title"
            required
            maxLength={120}
            defaultValue={listing?.title}
            placeholder="Beginner guitar lessons for adults"
            className="input"
            aria-invalid={!!err.title}
          />
        </Field>

        <Field id="category" label="Type of class" error={err.category}>
          <select id="category" name="category" required defaultValue={listing?.category ?? ""} className="input" aria-invalid={!!err.category}>
            <option value="" disabled>
              Choose a category
            </option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.label}
              </option>
            ))}
          </select>
        </Field>

        <Field id="description" label="Description" error={err.description}>
          <textarea
            id="description"
            name="description"
            required
            rows={7}
            maxLength={5000}
            defaultValue={listing?.description}
            placeholder="What will people learn? Who is it for? What should they bring?"
            className="input"
            aria-invalid={!!err.description}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="schedule" label="Schedule" hint="Optional" error={err.schedule}>
            <input id="schedule" name="schedule" defaultValue={listing?.schedule ?? ""} placeholder="Tuesdays & Thursdays, 6–7pm" className="input" />
          </Field>
          <Field id="level" label="Level / ages" hint="Optional" error={err.level}>
            <input id="level" name="level" defaultValue={listing?.level ?? ""} placeholder="Beginners, ages 16+" className="input" />
          </Field>
        </div>
      </Section>

      <Section title="Price">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["paid", "Paid"],
              ["free", "Free"],
              ["contact", "Contact for price"],
            ] as const
          ).map(([value, label]) => (
            <label
              key={value}
              className={`cursor-pointer rounded-lg border px-4 py-2 text-sm font-medium ${
                pricing === value ? "border-brand-600 bg-brand-50 text-brand-700" : "border-sand-300 bg-cream text-sand-700"
              }`}
            >
              <input type="radio" name="pricing" value={value} checked={pricing === value} onChange={() => setPricing(value)} className="sr-only" />
              {label}
            </label>
          ))}
        </div>
        {pricing === "paid" && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="price" label="Price (USD)" error={err.price}>
              <input
                id="price"
                name="price"
                type="number"
                min="0.01"
                step="0.01"
                required
                defaultValue={listing?.priceCents ? (listing.priceCents / 100).toFixed(2) : ""}
                placeholder="25"
                className="input"
                aria-invalid={!!err.price}
              />
            </Field>
            <Field id="priceUnit" label="Per" hint="Optional" error={err.priceUnit}>
              <input id="priceUnit" name="priceUnit" list="price-units" defaultValue={listing?.priceUnit ?? "class"} className="input" />
              <datalist id="price-units">
                <option value="class" />
                <option value="session" />
                <option value="hour" />
                <option value="week" />
                <option value="month" />
                <option value="term" />
              </datalist>
            </Field>
          </div>
        )}
      </Section>

      <Section title="Location" description="Used to show your class in nearby searches.">
        <Field id="addressLine" label="Street address" hint="Optional" error={err.addressLine}>
          <input id="addressLine" name="addressLine" defaultValue={listing?.addressLine ?? ""} placeholder="123 Main St" className="input" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="city" label="City / town" error={err.city}>
            <input id="city" name="city" required defaultValue={listing?.city} className="input" aria-invalid={!!err.city} />
          </Field>
          <Field id="region" label="State / region" hint="Optional" error={err.region}>
            <input id="region" name="region" defaultValue={listing?.region ?? ""} className="input" />
          </Field>
          <Field id="postalCode" label="Postal code" hint="Optional" error={err.postalCode}>
            <input id="postalCode" name="postalCode" defaultValue={listing?.postalCode ?? ""} className="input" />
          </Field>
          <Field id="country" label="Country" error={err.country}>
            <input id="country" name="country" required defaultValue={listing?.country ?? ""} placeholder="United States" className="input" aria-invalid={!!err.country} />
          </Field>
        </div>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="showExactAddress" defaultChecked={listing?.showExactAddress ?? false} className="mt-0.5 size-4 accent-brand-600" />
          <span>
            <span className="font-medium">Show the street address publicly</span>
            <span className="block text-sand-500">If unchecked, visitors only see the city and region.</span>
          </span>
        </label>
      </Section>

      <Section title="Photos">
        <ImageUploader initialKeys={listing?.imageKeys} />
        {err.imageKeys && <p className="field-error">{err.imageKeys}</p>}
      </Section>

      <div className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <label className="flex items-center gap-3 text-sm">
          <input type="checkbox" name="published" defaultChecked={listing?.published ?? true} className="size-4 accent-brand-600" />
          <span>
            <span className="font-medium">Published</span>
            <span className="block text-sand-500">Visible in search results</span>
          </span>
        </label>
        <div className="flex flex-col items-stretch gap-2 sm:items-end">
          {state?.message && <p className="text-sm text-red-600">{state.message}</p>}
          <button type="submit" disabled={pending} className="btn-primary px-6">
            {pending ? "Saving…" : submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
}

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="card flex flex-col gap-4 p-5 sm:p-6">
      <div>
        <h2 className="text-base font-semibold">{title}</h2>
        {description && <p className="text-sm text-sand-500">{description}</p>}
      </div>
      {children}
    </section>
  );
}

function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="label">
        {label} {hint && <span className="font-normal text-sand-400">({hint})</span>}
      </label>
      {children}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
