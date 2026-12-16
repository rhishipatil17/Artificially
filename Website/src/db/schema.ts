import { relations, sql } from "drizzle-orm";
import {
  boolean,
  check,
  doublePrecision,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

// ---------------------------------------------------------------------------
// Better Auth tables (names and columns follow Better Auth's core schema)
// ---------------------------------------------------------------------------

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (t) => [index("session_user_id_idx").on(t.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [index("account_user_id_idx").on(t.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [index("verification_identifier_idx").on(t.identifier)],
);

// ---------------------------------------------------------------------------
// App tables
// ---------------------------------------------------------------------------

export const listing = pgTable(
  "listing",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),

    title: text("title").notNull(),
    description: text("description").notNull(),
    /** One of the slugs in src/lib/categories.ts */
    category: text("category").notNull(),

    /** Price in cents; null means "contact for price". 0 means free. */
    priceCents: integer("price_cents"),
    /** e.g. "class", "month", "session", "term" */
    priceUnit: text("price_unit"),
    /** Free text, e.g. "Tuesdays & Thursdays, 6–7pm" */
    schedule: text("schedule"),
    /** Free text, e.g. "Beginners", "Ages 8–12" */
    level: text("level"),

    addressLine: text("address_line"),
    city: text("city").notNull(),
    region: text("region"),
    postalCode: text("postal_code"),
    country: text("country").notNull(),
    /** When false, the public page shows only city/region. */
    showExactAddress: boolean("show_exact_address").notNull().default(false),
    latitude: doublePrecision("latitude").notNull(),
    longitude: doublePrecision("longitude").notNull(),

    /** R2 object keys, first one is the cover image. */
    imageKeys: text("image_keys").array().notNull().default([]),

    published: boolean("published").notNull().default(true),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    index("listing_user_id_idx").on(t.userId),
    index("listing_category_idx").on(t.category),
    index("listing_lat_lng_idx").on(t.latitude, t.longitude),
    index("listing_created_at_idx").on(t.createdAt),
  ],
);

/** Messages sent from a listing's contact form (kept for rate limiting and history). */
export const inquiry = pgTable(
  "inquiry",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    listingId: uuid("listing_id")
      .notNull()
      .references(() => listing.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    email: text("email").notNull(),
    message: text("message").notNull(),
    ipAddress: text("ip_address"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [
    index("inquiry_listing_id_idx").on(t.listingId),
    index("inquiry_ip_created_idx").on(t.ipAddress, t.createdAt),
  ],
);

/** A star rating (1–5) with an optional comment. One review per person per listing. */
export const review = pgTable(
  "review",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    listingId: uuid("listing_id")
      .notNull()
      .references(() => listing.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    rating: integer("rating").notNull(),
    comment: text("comment"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    uniqueIndex("review_listing_user_idx").on(t.listingId, t.userId),
    index("review_listing_created_idx").on(t.listingId, t.createdAt),
    check("review_rating_range", sql`${t.rating} between 1 and 5`),
  ],
);

/** Cache of geocoded place names so we stay within Nominatim's usage policy. */
export const geocodeCache = pgTable("geocode_cache", {
  query: text("query").primaryKey(),
  latitude: doublePrecision("latitude").notNull(),
  longitude: doublePrecision("longitude").notNull(),
  displayName: text("display_name").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const userRelations = relations(user, ({ many }) => ({
  listings: many(listing),
  reviews: many(review),
}));

export const listingRelations = relations(listing, ({ one, many }) => ({
  owner: one(user, { fields: [listing.userId], references: [user.id] }),
  inquiries: many(inquiry),
  reviews: many(review),
}));

export const reviewRelations = relations(review, ({ one }) => ({
  listing: one(listing, { fields: [review.listingId], references: [listing.id] }),
  author: one(user, { fields: [review.userId], references: [user.id] }),
}));

export const inquiryRelations = relations(inquiry, ({ one }) => ({
  listing: one(listing, { fields: [inquiry.listingId], references: [listing.id] }),
}));

export type Listing = typeof listing.$inferSelect;
export type NewListing = typeof listing.$inferInsert;
export type Review = typeof review.$inferSelect;
