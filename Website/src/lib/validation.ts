import { z } from "zod";
import { categorySlugs } from "./categories";
import { site } from "./site";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional()
    .transform((v) => v ?? null);

export const listingSchema = z
  .object({
    title: z.string().trim().min(4, "Title is too short").max(120, "Title is too long"),
    description: z.string().trim().min(20, "Please describe the class in at least 20 characters").max(5000),
    category: z.enum(categorySlugs, { error: "Choose a category" }),
    pricing: z.enum(["paid", "free", "contact"]),
    price: z.string().trim().optional(),
    priceUnit: optionalText(40),
    schedule: optionalText(300),
    level: optionalText(100),
    addressLine: optionalText(200),
    city: z.string().trim().min(1, "City is required").max(100),
    region: optionalText(100),
    postalCode: optionalText(20),
    country: z.string().trim().min(2, "Country is required").max(100),
    showExactAddress: z.boolean(),
    published: z.boolean(),
    imageKeys: z.array(z.string().min(1).max(300)).max(site.maxImages, `Up to ${site.maxImages} photos`),
  })
  .superRefine((data, ctx) => {
    if (data.pricing === "paid") {
      const n = Number(data.price);
      if (!data.price || !Number.isFinite(n) || n <= 0 || n > 100000) {
        ctx.addIssue({ code: "custom", path: ["price"], message: "Enter a price greater than 0" });
      }
    }
  });

export type ListingInput = z.infer<typeof listingSchema>;

export const inquirySchema = z.object({
  listingId: z.uuid(),
  name: z.string().trim().min(1, "Your name is required").max(100),
  email: z.email("Enter a valid email address").trim().max(200),
  message: z.string().trim().min(10, "Message is too short").max(3000, "Message is too long"),
});

export const reviewSchema = z.object({
  listingId: z.uuid(),
  rating: z.coerce.number().int().min(1, "Choose a star rating").max(5, "Choose a star rating"),
  comment: z
    .string()
    .trim()
    .max(2000, "Review is too long (2000 characters max)")
    .transform((v) => (v === "" ? null : v)),
});

export const uploadRequestSchema = z.object({
  contentType: z.enum(site.allowedImageTypes, { error: "Only JPEG, PNG or WebP images are allowed" }),
  size: z
    .number()
    .int()
    .positive()
    .max(site.maxImageBytes, `Images must be ${site.maxImageBytes / 1024 / 1024} MB or smaller`),
});

export type FieldErrors = Partial<Record<string, string>>;

/** Flatten a ZodError to { field: firstMessage }. */
export function fieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    out[key] ??= issue.message;
  }
  return out;
}
