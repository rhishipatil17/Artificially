import "server-only";
import { Resend } from "resend";
import { site } from "./site";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

type SendArgs = {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
};

export async function sendEmail({ to, subject, html, text, replyTo }: SendArgs) {
  if (!resend) {
    // Development fallback: no API key, so print the email instead of sending it.
    console.log(`\n[email] To: ${to}\n[email] Subject: ${subject}\n${text}\n`);
    return;
  }
  const from = process.env.EMAIL_FROM;
  if (!from) throw new Error("EMAIL_FROM is not set");

  const { error } = await resend.emails.send({ from, to, subject, html, text, replyTo });
  if (error) {
    console.error("[email] Resend error", error);
    throw new Error("Failed to send email");
  }
}

export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Minimal, email-client-friendly layout with a single call-to-action button. */
export function emailLayout({ heading, body, ctaLabel, ctaUrl }: { heading: string; body: string; ctaLabel?: string; ctaUrl?: string }) {
  const button = ctaUrl
    ? `<p style="margin:28px 0"><a href="${ctaUrl}" style="background:#84552b;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600">${escapeHtml(ctaLabel ?? "Open")}</a></p>
       <p style="color:#75644f;font-size:13px">Or paste this link into your browser:<br><a href="${ctaUrl}" style="color:#84552b;word-break:break-all">${ctaUrl}</a></p>`
    : "";
  return `<!doctype html><html><body style="margin:0;background:#f8f3eb;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#2a2119">
  <div style="max-width:560px;margin:0 auto;padding:32px 20px">
    <div style="background:#fffcf7;border-radius:12px;padding:32px">
      <p style="margin:0 0 24px;font-weight:700;color:#84552b">${escapeHtml(site.name)}</p>
      <h1 style="font-size:20px;margin:0 0 16px">${escapeHtml(heading)}</h1>
      <div style="font-size:15px;line-height:1.6">${body}</div>
      ${button}
    </div>
  </div></body></html>`;
}
