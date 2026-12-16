"use client";

import Link from "next/link";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export function SignUpForm({ next }: { next: string }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));

    if (password !== String(form.get("confirm"))) {
      setError("Passwords don't match");
      return;
    }

    setPending(true);
    setError(null);
    const { error } = await authClient.signUp.email({
      name: String(form.get("name")).trim(),
      email,
      password,
      callbackURL: next, // where the email confirmation link lands
    });
    setPending(false);

    if (error) {
      setError(error.message ?? "Couldn't create your account");
      return;
    }
    setSentTo(email);
  }

  if (sentTo) {
    return (
      <div className="rounded-xl bg-green-50 p-5 text-sm text-green-900">
        <p className="font-semibold">Check your inbox</p>
        <p className="mt-1">
          We sent a confirmation link to <strong>{sentTo}</strong>. Click it to activate your account. You&apos;ll be signed in automatically.
        </p>
        <p className="mt-3 text-green-800">
          No email after a few minutes? Check your spam folder. If you&apos;ve signed up before with this address, no new email is sent.{" "}
          <Link href="/sign-in" className="font-semibold underline">
            Sign in
          </Link>{" "}
          or{" "}
          <Link href="/forgot-password" className="font-semibold underline">
            reset your password
          </Link>{" "}
          instead.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <div>
        <label htmlFor="name" className="label">
          Name
        </label>
        <input id="name" name="name" autoComplete="name" required maxLength={100} className="input" />
      </div>
      <div>
        <label htmlFor="email" className="label">
          Email
        </label>
        <input id="email" name="email" type="email" autoComplete="email" required className="input" />
      </div>
      <div>
        <label htmlFor="password" className="label">
          Password
        </label>
        <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required className="input" />
        <p className="mt-1 text-xs text-sand-500">At least 8 characters.</p>
      </div>
      <div>
        <label htmlFor="confirm" className="label">
          Confirm password
        </label>
        <input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={8} required className="input" />
      </div>
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <button type="submit" disabled={pending} className="btn-primary">
        {pending ? "Creating account…" : "Create account"}
      </button>
    </form>
  );
}
