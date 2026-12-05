import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

// ─── Enums ──────────────────────────────────────────────────────────────────
export const userRole = pgEnum("user_role", ["professional", "association", "company"]);
export const orgType = pgEnum("org_type", ["association", "company"]);
export const verificationStatus = pgEnum("verification_status", ["pending", "verified", "rejected"]);
export const missionType = pgEnum("mission_type", ["skill_donation", "paid"]);
export const missionLifecycle = pgEnum("mission_lifecycle", [
  "draft",
  "published",
  "assigned",
  "completed",
  "cancelled",
  "archived",
]);
export const fundingStatus = pgEnum("funding_status", [
  "not_required",
  "seeking",
  "secured",
  "failed",
  "refunded",
]);
export const applicationStatus = pgEnum("application_status", [
  "pending",
  "accepted",
  "rejected",
  "withdrawn",
]);
export const collaborationStatus = pgEnum("collaboration_status", [
  "in_progress",
  "submitted",
  "revision_requested",
  "completed",
  "cancelled",
]);
export const deliverableStatus = pgEnum("deliverable_status", [
  "submitted",
  "revision_requested",
  "accepted",
]);
export const fundingTxStatus = pgEnum("funding_tx_status", [
  "pending",
  "confirmed",
  "failed",
  "refunded",
]);
export const offerStatus = pgEnum("offer_status", ["draft", "published", "paused", "archived"]);
export const requestStatus = pgEnum("request_status", ["pending", "accepted", "declined", "withdrawn"]);
export const recommendationStatus = pgEnum("recommendation_status", ["proposed", "approved", "declined"]);
export const subscriptionStatus = pgEnum("subscription_status", ["active", "cancelled"]);

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

// ─── Better Auth tables ─────────────────────────────────────────────────────
export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  role: userRole("role").notNull(),
  country: text("country").notNull().default("FR"),
  locale: text("locale").notNull().default("fr"),
  ...timestamps,
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    token: text("token").notNull().unique(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    ...timestamps,
  },
  (t) => [index("session_user_idx").on(t.userId)],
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
    accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
    scope: text("scope"),
    password: text("password"),
    ...timestamps,
  },
  (t) => [index("account_user_idx").on(t.userId)],
);

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  ...timestamps,
});

// ─── Profiles & organizations ───────────────────────────────────────────────
export const professionalProfiles = pgTable("professional_profiles", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  title: text("title").notNull().default(""),
  bio: text("bio").notNull().default(""),
  category: text("category"),
  // Premium only: up to 2 extra categories (PROF-01). Quotas enforced server-side.
  extraCategories: text("extra_categories").array().notNull().default(sql`'{}'::text[]`),
  skills: text("skills").array().notNull().default(sql`'{}'::text[]`),
  causes: text("causes").array().notNull().default(sql`'{}'::text[]`),
  languages: text("languages").notNull().default(""),
  level: text("level"),
  city: text("city"),
  country: text("country").notNull().default("FR"),
  hoursPerWeek: integer("hours_per_week"),
  portfolioUrl: text("portfolio_url"),
  linkedinUrl: text("linkedin_url"),
  isPublic: boolean("is_public").notNull().default(true),
  recruiterContactConsent: boolean("recruiter_contact_consent").notNull().default(false),
  ...timestamps,
});

export const organizations = pgTable(
  "organizations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    // MVP: one administrator per organization (PRD AUTH-01).
    ownerId: text("owner_id")
      .notNull()
      .unique()
      .references(() => user.id, { onDelete: "cascade" }),
    type: orgType("type").notNull(),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    sector: text("sector"),
    legalId: text("legal_id"),
    representativeTitle: text("representative_title"),
    contactEmail: text("contact_email"),
    city: text("city"),
    country: text("country").notNull().default("FR"),
    website: text("website"),
    causes: text("causes").array().notNull().default(sql`'{}'::text[]`),
    verification: verificationStatus("verification").notNull().default("pending"),
    ...timestamps,
  },
  (t) => [index("org_type_idx").on(t.type)],
);

// ─── Missions ───────────────────────────────────────────────────────────────
export const missions = pgTable(
  "missions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    associationId: uuid("association_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    summary: text("summary").notNull(),
    context: text("context").notNull(),
    deliverables: text("deliverables").notNull(),
    successCriteria: text("success_criteria").notNull().default(""),
    category: text("category").notNull(),
    skills: text("skills").array().notNull().default(sql`'{}'::text[]`),
    cause: text("cause").notNull(),
    level: text("level").notNull(),
    estimatedHours: integer("estimated_hours").notNull(),
    durationWeeks: integer("duration_weeks").notNull(),
    applicationDeadline: date("application_deadline", { mode: "string" }),
    locationMode: text("location_mode").notNull(),
    city: text("city"),
    type: missionType("type").notNull(),
    budgetCents: integer("budget_cents"),
    currency: text("currency").notNull().default("EUR"),
    fundingDeadline: date("funding_deadline", { mode: "string" }),
    lifecycle: missionLifecycle("lifecycle").notNull().default("draft"),
    fundingStatus: fundingStatus("funding_status").notNull().default("not_required"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [
    index("missions_catalog_idx").on(t.lifecycle, t.publishedAt),
    index("missions_association_idx").on(t.associationId),
    check(
      "missions_budget_ck",
      sql`(${t.type} = 'skill_donation' AND ${t.budgetCents} IS NULL)
        OR (${t.type} = 'paid' AND ${t.budgetCents} > 0)`,
    ),
  ],
);

export const applications = pgTable(
  "applications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    missionId: uuid("mission_id")
      .notNull()
      .references(() => missions.id, { onDelete: "cascade" }),
    professionalId: text("professional_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    message: text("message").notNull(),
    availability: text("availability").notNull(),
    portfolioUrl: text("portfolio_url"),
    status: applicationStatus("status").notNull().default("pending"),
    decidedAt: timestamp("decided_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("applications_unique_idx").on(t.missionId, t.professionalId),
    index("applications_professional_idx").on(t.professionalId),
  ],
);

export type CollaborationSnapshot = {
  title: string;
  deliverables: string;
  successCriteria: string;
  estimatedHours: number;
  skills: string[];
  associationName: string;
};

export const collaborations = pgTable(
  "collaborations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    // Exclusive source (COL-01): an accepted application (one position per mission
    // in P0) or an accepted service request.
    missionId: uuid("mission_id")
      .unique()
      .references(() => missions.id, { onDelete: "cascade" }),
    applicationId: uuid("application_id")
      .unique()
      .references(() => applications.id, { onDelete: "cascade" }),
    serviceRequestId: uuid("service_request_id")
      .unique()
      .references(() => serviceRequests.id, { onDelete: "cascade" }),
    professionalId: text("professional_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    associationId: uuid("association_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    snapshot: jsonb("snapshot").$type<CollaborationSnapshot>().notNull(),
    status: collaborationStatus("status").notNull().default("in_progress"),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [
    index("collab_professional_idx").on(t.professionalId),
    index("collab_association_idx").on(t.associationId),
    check(
      "collab_source_ck",
      sql`(${t.missionId} IS NOT NULL AND ${t.applicationId} IS NOT NULL AND ${t.serviceRequestId} IS NULL)
        OR (${t.missionId} IS NULL AND ${t.applicationId} IS NULL AND ${t.serviceRequestId} IS NOT NULL)`,
    ),
  ],
);

export const deliverables = pgTable(
  "deliverables",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    collaborationId: uuid("collaboration_id")
      .notNull()
      .references(() => collaborations.id, { onDelete: "cascade" }),
    version: integer("version").notNull(),
    url: text("url").notNull(),
    note: text("note").notNull().default(""),
    status: deliverableStatus("status").notNull().default("submitted"),
    feedback: text("feedback"),
    authorId: text("author_id")
      .notNull()
      .references(() => user.id),
    ...timestamps,
  },
  (t) => [uniqueIndex("deliverables_version_idx").on(t.collaborationId, t.version)],
);

export const portfolioEntries = pgTable(
  "portfolio_entries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    collaborationId: uuid("collaboration_id")
      .notNull()
      .unique()
      .references(() => collaborations.id, { onDelete: "cascade" }),
    professionalId: text("professional_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    associationId: uuid("association_id")
      .notNull()
      .references(() => organizations.id),
    missionId: uuid("mission_id").references(() => missions.id),
    title: text("title").notNull(),
    associationName: text("association_name").notNull(),
    summary: text("summary").notNull(),
    skills: text("skills").array().notNull().default(sql`'{}'::text[]`),
    hours: integer("hours").notNull(),
    deliverableUrl: text("deliverable_url"),
    attestation: text("attestation").notNull(),
    isPublic: boolean("is_public").notNull().default(true),
    completedAt: timestamp("completed_at", { withTimezone: true }).notNull(),
    ...timestamps,
  },
  (t) => [index("portfolio_professional_idx").on(t.professionalId)],
);

export const fundings = pgTable(
  "fundings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    missionId: uuid("mission_id")
      .notNull()
      .references(() => missions.id, { onDelete: "cascade" }),
    funderId: text("funder_id")
      .notNull()
      .references(() => user.id),
    companyId: uuid("company_id").references(() => organizations.id),
    amountCents: integer("amount_cents").notNull(),
    feeCents: integer("fee_cents").notNull().default(0),
    currency: text("currency").notNull().default("EUR"),
    status: fundingTxStatus("status").notNull().default("confirmed"),
    isAnonymous: boolean("is_anonymous").notNull().default(false),
    isSimulated: boolean("is_simulated").notNull().default(true),
    idempotencyKey: text("idempotency_key").notNull().unique(),
    ...timestamps,
  },
  (t) => [
    index("fundings_mission_idx").on(t.missionId, t.status),
    index("fundings_funder_idx").on(t.funderId),
    check("fundings_amount_ck", sql`${t.amountCents} > 0 AND ${t.feeCents} >= 0`),
  ],
);

export const auditEvents = pgTable(
  "audit_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    actorId: text("actor_id").references(() => user.id, { onDelete: "set null" }),
    action: text("action").notNull(),
    targetType: text("target_type").notNull(),
    targetId: text("target_id").notNull(),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("audit_target_idx").on(t.targetType, t.targetId)],
);

// ─── Service offers (SVC-01, SVC-02) ────────────────────────────────────────
export const serviceOffers = pgTable(
  "service_offers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    professionalId: text("professional_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    description: text("description").notNull(),
    deliverables: text("deliverables").notNull(),
    exclusions: text("exclusions").notNull().default(""),
    prerequisites: text("prerequisites").notNull().default(""),
    category: text("category").notNull(),
    skills: text("skills").array().notNull().default(sql`'{}'::text[]`),
    causes: text("causes").array().notNull().default(sql`'{}'::text[]`),
    estimatedHours: integer("estimated_hours").notNull(),
    deliveryDays: integer("delivery_days").notNull(),
    // Total slots; reserved = accepted requests (computed under row lock).
    capacity: integer("capacity").notNull().default(1),
    locationMode: text("location_mode").notNull().default("remote"),
    status: offerStatus("status").notNull().default("draft"),
    ...timestamps,
  },
  (t) => [
    index("offers_catalog_idx").on(t.status, t.updatedAt),
    index("offers_professional_idx").on(t.professionalId),
    check("offers_capacity_ck", sql`${t.capacity} BETWEEN 1 AND 20`),
  ],
);

export const serviceRequests = pgTable(
  "service_requests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    offerId: uuid("offer_id")
      .notNull()
      .references(() => serviceOffers.id, { onDelete: "cascade" }),
    associationId: uuid("association_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    requesterId: text("requester_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    message: text("message").notNull(),
    desiredDate: date("desired_date", { mode: "string" }),
    status: requestStatus("status").notNull().default("pending"),
    responseMessage: text("response_message"),
    decidedAt: timestamp("decided_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [
    // One open request per association and offer.
    uniqueIndex("requests_open_unique_idx").on(t.offerId, t.associationId).where(sql`${t.status} = 'pending'`),
    index("requests_association_idx").on(t.associationId),
  ],
);

// ─── Recommendations (REV-01) ───────────────────────────────────────────────
export const recommendations = pgTable(
  "recommendations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    collaborationId: uuid("collaboration_id")
      .notNull()
      .unique()
      .references(() => collaborations.id, { onDelete: "cascade" }),
    professionalId: text("professional_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    associationId: uuid("association_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    // Factual draft generated from data; the association edits it before approval.
    draft: text("draft").notNull(),
    text: text("text"),
    status: recommendationStatus("status").notNull().default("proposed"),
    decidedAt: timestamp("decided_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [index("reco_professional_idx").on(t.professionalId, t.status)],
);

// ─── Subscriptions (SUB-01) — simulated, no real billing ───────────────────
export const subscriptions = pgTable(
  "subscriptions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .unique()
      .references(() => user.id, { onDelete: "cascade" }),
    plan: text("plan").notNull(),
    status: subscriptionStatus("status").notNull().default("active"),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
    renewsAt: timestamp("renews_at", { withTimezone: true }),
    isSimulated: boolean("is_simulated").notNull().default(true),
    ...timestamps,
  },
);

// ─── Notifications (NOT-01) ─────────────────────────────────────────────────
export const notifications = pgTable(
  "notifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    title: text("title").notNull(),
    href: text("href").notNull(),
    dedupeKey: text("dedupe_key").notNull().unique(),
    readAt: timestamp("read_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("notifications_user_idx").on(t.userId, t.readAt)],
);
