import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { Divider, GoogleButton } from "@/components/auth/google-button";
import { SignInForm } from "@/components/auth/sign-in-form";
import { safeNext } from "@/lib/safe-redirect";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const next = safeNext(sp.next);
  if (await getSession()) redirect(next);

  const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Sign in to manage your class listings."
      footer={
        <>
          New here?{" "}
          <Link href={`/sign-up?next=${encodeURIComponent(next)}`} className="font-semibold text-brand-600 hover:text-brand-700">
            Create an account
          </Link>
        </>
      }
    >
      {sp.reset && <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">Password updated. Sign in with your new password.</p>}
      {sp.error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">Sign-in failed. Please try again.</p>}
      {googleEnabled && (
        <>
          <GoogleButton callbackURL={next} />
          <Divider />
        </>
      )}
      <SignInForm next={next} />
    </AuthCard>
  );
}
