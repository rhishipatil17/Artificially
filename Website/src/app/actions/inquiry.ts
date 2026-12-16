"use server";

import { and, eq, gt, sql } from "drizzle-orm";
import { headers } from "next/headers";
import { db } from "@/db";
import { inquiry, listing, user } from "@/db/schema";
import { emailLayout, escapeHtml, sendEmail } from "@/lib/email";
import { appUrl } from "@/lib/site";
import { fieldErrors, inquirySchema, type FieldErrors } from "@/lib/validation";

export type InquiryState = { ok?: boolean; errors?: FieldErrors; message?: string } | undefined;

const MAX_PER_IP_PER_HOUR = 5;

export async function sendInquiry(_prev: InquiryState, formData: FormData): Promise<InquiryState> {
  // Honeypot: real visitors never see or fill this field.
  if (formData.get("website")) return { ok: true };

  const parsed = inquirySchema.safeParse({
    listingId: formData.get("listingId"),
    name: formData.get("name") ?? "",
    email: formData.get("email") ?? "",
    message: formData.get("message") ?? "",
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const input = parsed.data;

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || null;

  if (ip) {
    const [{ recent }] = await db
      .select({ recent: sql<number>`count(*)::int` })
      .from(inquiry)
      .where(and(eq(inquiry.ipAddress, ip), gt(inquiry.createdAt, new Date(Date.now() - 60 * 60 * 1000))));
    if (recent >= MAX_PER_IP_PER_HOUR) {
      return { message: "You've sent several messages recently. Please try again in an hour." };
    }
  }

  const [target] = await db
    .select({ id: listing.id, title: listing.title, ownerEmail: user.email, ownerName: user.name })
    .from(listing)
    .innerJoin(user, eq(listing.userId, user.id))
    .where(and(eq(listing.id, input.listingId), eq(listing.published, true)))
    .limit(1);
  if (!target) return { message: "This class is no longer available." };

  await db.insert(inquiry).values({ ...input, ipAddress: ip });

  const listingUrl = appUrl(`/classes/${target.id}`);
  try {
    await sendEmail({
      to: target.ownerEmail,
      replyTo: input.email,
      subject: `New enquiry about "${target.title}"`,
      text: `Hi ${target.ownerName},\n\n${input.name} (${input.email}) sent a message about your class "${target.title}":\n\n${input.message}\n\nReply to this email to respond directly.\n\n${listingUrl}`,
      html: emailLayout({
        heading: `New enquiry about “${target.title}”`,
        body: `<p>Hi ${escapeHtml(target.ownerName)},</p>
          <p><strong>${escapeHtml(input.name)}</strong> (${escapeHtml(input.email)}) sent you a message:</p>
          <blockquote style="margin:16px 0;padding:12px 16px;background:#f1e9dd;border-radius:8px;white-space:pre-wrap">${escapeHtml(input.message)}</blockquote>
          <p>Reply to this email to respond directly to ${escapeHtml(input.name)}.</p>`,
        ctaLabel: "View your listing",
        ctaUrl: listingUrl,
      }),
    });
  } catch {
    return { message: "We couldn't send your message right now. Please try again later." };
  }

  return { ok: true, message: "Message sent! The instructor will reply to you by email." };
}
