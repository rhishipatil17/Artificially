"use client";

import { useActionState } from "react";
import { sendInquiry, type InquiryState } from "@/app/actions/inquiry";

export function ContactForm({ listingId, defaultName, defaultEmail }: { listingId: string; defaultName?: string; defaultEmail?: string }) {
  const [state, action, pending] = useActionState<InquiryState, FormData>(sendInquiry, undefined);

  if (state?.ok) {
    return (
      <div className="rounded-xl bg-green-50 p-4 text-sm text-green-800">
        <p className="font-semibold">Message sent!</p>
        <p className="mt-1">The instructor will reply to you by email.</p>
      </div>
    );
  }

  const err = state?.errors ?? {};

  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="listingId" value={listingId} />
      {/* Honeypot field, hidden from people; bots tend to fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>
          Website <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div>
        <label htmlFor="c-name" className="label">
          Your name
        </label>
        <input id="c-name" name="name" required defaultValue={defaultName} className="input" aria-invalid={!!err.name} />
        {err.name && <p className="field-error">{err.name}</p>}
      </div>
      <div>
        <label htmlFor="c-email" className="label">
          Your email
        </label>
        <input id="c-email" name="email" type="email" required defaultValue={defaultEmail} className="input" aria-invalid={!!err.email} />
        {err.email && <p className="field-error">{err.email}</p>}
      </div>
      <div>
        <label htmlFor="c-message" className="label">
          Message
        </label>
        <textarea
          id="c-message"
          name="message"
          required
          rows={5}
          className="input"
          placeholder="Hi! I'm interested in this class. Is there space for a beginner?"
          aria-invalid={!!err.message}
        />
        {err.message && <p className="field-error">{err.message}</p>}
      </div>

      {state?.message && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{state.message}</p>}

      <button type="submit" disabled={pending} className="btn-primary">
        {pending ? "Sending…" : "Send message"}
      </button>
      <p className="text-xs text-sand-500">Your email is shared with the instructor so they can reply.</p>
    </form>
  );
}
