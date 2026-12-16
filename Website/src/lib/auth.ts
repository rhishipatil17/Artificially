import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { emailLayout, escapeHtml, sendEmail } from "./email";
import { site } from "./site";

const googleConfigured = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

export const auth = betterAuth({
  appName: site.name,
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    requireEmailVerification: true,
    sendResetPassword: async ({ user, url }) => {
      await sendEmail({
        to: user.email,
        subject: `Reset your ${site.name} password`,
        text: `Hi ${user.name},\n\nReset your password using this link (valid for 1 hour):\n${url}\n\nIf you didn't ask for this, you can ignore this email.`,
        html: emailLayout({
          heading: "Reset your password",
          body: `<p>Hi ${escapeHtml(user.name)},</p><p>Click the button below to choose a new password. The link is valid for 1 hour.</p><p>If you didn't ask for this, you can ignore this email.</p>`,
          ctaLabel: "Reset password",
          ctaUrl: url,
        }),
      });
    },
  },

  emailVerification: {
    sendOnSignUp: true,
    // Re-send the link when an unverified user tries to sign in.
    sendOnSignIn: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      await sendEmail({
        to: user.email,
        subject: `Confirm your email for ${site.name}`,
        text: `Hi ${user.name},\n\nConfirm your email address to finish creating your account:\n${url}`,
        html: emailLayout({
          heading: "Confirm your email",
          body: `<p>Hi ${escapeHtml(user.name)},</p><p>Confirm your email address to finish creating your account and start listing classes.</p>`,
          ctaLabel: "Confirm email",
          ctaUrl: url,
        }),
      });
    },
  },

  socialProviders: googleConfigured
    ? {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID!,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        },
      }
    : {},

  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["google"],
    },
  },

  // Must be last so cookies set inside server actions reach the browser.
  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
