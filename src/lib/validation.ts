import { z } from "zod";
import {
  CATEGORY_SLUGS,
  CAUSE_SLUGS,
  LEVEL_SLUGS,
  LOCATION_SLUGS,
  isSkillInCategory,
} from "./taxonomy";

const trimmed = (min: number, max: number, label: string) =>
  z
    .string()
    .trim()
    .min(min, `${label}: at least ${min} characters.`)
    .max(max, `${label}: at most ${max} characters.`);

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : null));

export const httpsUrl = z
  .string()
  .trim()
  .max(500, "Link is too long.")
  .url("Invalid link.")
  .refine((v) => v.startsWith("https://"), "The link must start with https://");

const optionalHttpsUrl = z
  .union([z.literal(""), httpsUrl])
  .optional()
  .transform((v) => (v ? v : null));

export const signUpSchema = z.object({
  role: z.enum(["professional", "association", "company"], { error: "Choose a role." }),
  name: trimmed(2, 80, "Name"),
  email: z.string().trim().toLowerCase().email("Invalid email address.").max(254),
  password: z
    .string()
    .min(12, "Password: at least 12 characters.")
    .max(128, "Password: at most 128 characters."),
  orgName: z.string().trim().max(120).optional(),
  terms: z.literal("on", { error: "You must accept the terms of use." }),
});

export const signInSchema = z.object({
  email: z.string().trim().toLowerCase().email("Invalid email address."),
  password: z.string().min(1, "Password is required.").max(128),
});

// Plan quotas (categories, skills) are enforced server-side in saveProfessionalProfile.
export const professionalProfileSchema = z.object({
  title: trimmed(3, 100, "Title"),
  bio: z.string().trim().max(1000, "Bio: at most 1000 characters."),
  category: z.enum(CATEGORY_SLUGS, { error: "Choose a category." }),
  extraCategories: z.array(z.enum(CATEGORY_SLUGS)).max(2),
  skills: z.array(z.string().max(40)).min(1, "Choose at least one skill.").max(30, "30 skills maximum."),
  causes: z.array(z.enum(CAUSE_SLUGS)).max(5, "5 causes maximum."),
  languages: z.string().trim().max(120),
  level: z.enum(LEVEL_SLUGS, { error: "Choose a level." }),
  city: optionalText(80),
  hoursPerWeek: z.coerce.number().int().min(1).max(40).optional().catch(undefined),
  portfolioUrl: optionalHttpsUrl,
  linkedinUrl: optionalHttpsUrl,
  isPublic: z.boolean(),
  recruiterContactConsent: z.boolean(),
});

export const organizationSchema = z.object({
  name: trimmed(2, 120, "Name"),
  description: z.string().trim().max(2000, "Description: at most 2000 characters."),
  city: optionalText(80),
  website: optionalHttpsUrl,
  sector: optionalText(80),
  legalId: optionalText(40),
  representativeTitle: optionalText(80),
  contactEmail: z
    .union([z.literal(""), z.string().trim().toLowerCase().email("Invalid email address.").max(254)])
    .optional()
    .transform((v) => (v ? v : null)),
  causes: z.array(z.enum(CAUSE_SLUGS)).max(5, "5 causes maximum."),
});

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date.")
  .optional()
  .or(z.literal(""))
  .transform((v) => (v ? v : null));

export const missionSchema = z
  .object({
    title: trimmed(5, 100, "Title"),
    summary: trimmed(20, 280, "Summary"),
    context: trimmed(50, 5000, "Context"),
    deliverables: trimmed(10, 2000, "Deliverables"),
    successCriteria: z.string().trim().max(2000),
    category: z.enum(CATEGORY_SLUGS, { error: "Choose a category." }),
    skills: z.array(z.string()).min(1, "Choose at least one skill.").max(8, "8 skills maximum."),
    cause: z.enum(CAUSE_SLUGS, { error: "Choose a cause." }),
    level: z.enum(LEVEL_SLUGS, { error: "Choose a level." }),
    estimatedHours: z.coerce.number({ error: "Number of hours is required." }).int().min(1, "1 h minimum.").max(500, "500 h maximum."),
    durationWeeks: z.coerce.number({ error: "Duration is required." }).int().min(1, "1 week minimum.").max(52, "52 weeks maximum."),
    applicationDeadline: isoDate,
    locationMode: z.enum(LOCATION_SLUGS, { error: "Choose a work mode." }),
    city: optionalText(80),
    type: z.enum(["skill_donation", "paid"], { error: "Choose a mission type." }),
    budgetEuros: z.string().trim().optional(),
    fundingDeadline: isoDate,
    intent: z.enum(["draft", "publish"]),
  })
  .superRefine((v, ctx) => {
    for (const s of v.skills) {
      if (!isSkillInCategory(v.category, s)) {
        ctx.addIssue({ code: "custom", path: ["skills"], message: "Skill does not belong to the chosen category." });
        break;
      }
    }
    if (v.type === "paid") {
      const n = Number((v.budgetEuros ?? "").replace(",", "."));
      if (!Number.isFinite(n) || n < 50 || n > 50000) {
        ctx.addIssue({ code: "custom", path: ["budgetEuros"], message: "Budget must be between €50 and €50,000." });
      }
      if (!v.fundingDeadline) {
        ctx.addIssue({ code: "custom", path: ["fundingDeadline"], message: "Funding deadline is required." });
      }
    }
  });

export const applicationSchema = z.object({
  missionId: z.string().uuid(),
  message: trimmed(30, 2000, "Motivation"),
  availability: trimmed(3, 200, "Availability"),
  portfolioUrl: optionalHttpsUrl,
  acceptTerms: z.literal("on", { error: "You must accept the mission terms." }),
});

export const deliverableSchema = z.object({
  collaborationId: z.string().uuid(),
  url: httpsUrl,
  note: z.string().trim().max(2000),
});

export const revisionSchema = z.object({
  collaborationId: z.string().uuid(),
  feedback: trimmed(10, 2000, "Revision request"),
});

export const fundingSchema = z.object({
  missionId: z.string().uuid(),
  amountEuros: z.string().trim().min(1, "Amount is required."),
  idempotencyKey: z.string().uuid(),
  isAnonymous: z.boolean(),
});

export const offerSchema = z
  .object({
    title: trimmed(5, 100, "Title"),
    description: trimmed(50, 5000, "Description"),
    deliverables: trimmed(10, 2000, "Deliverables"),
    exclusions: z.string().trim().max(1000),
    prerequisites: z.string().trim().max(1000),
    category: z.enum(CATEGORY_SLUGS, { error: "Choose a category." }),
    skills: z.array(z.string()).min(1, "Choose at least one skill.").max(8, "8 skills maximum."),
    causes: z.array(z.enum(CAUSE_SLUGS)).max(5, "5 causes maximum."),
    estimatedHours: z.coerce.number({ error: "Number of hours is required." }).int().min(1, "1 h minimum.").max(200, "200 h maximum."),
    deliveryDays: z.coerce.number({ error: "Delivery time is required." }).int().min(1, "1 day minimum.").max(120, "120 days maximum."),
    capacity: z.coerce.number({ error: "Number of slots is required." }).int().min(1, "1 slot minimum.").max(20, "20 slots maximum."),
    locationMode: z.enum(LOCATION_SLUGS, { error: "Choose a work mode." }),
    intent: z.enum(["draft", "publish"]),
  })
  .superRefine((v, ctx) => {
    if (!v.skills.every((s) => isSkillInCategory(v.category, s))) {
      ctx.addIssue({ code: "custom", path: ["skills"], message: "Skill does not belong to the chosen category." });
    }
  });

export const serviceRequestSchema = z.object({
  offerId: z.string().uuid(),
  message: trimmed(30, 2000, "Description of the need"),
  desiredDate: isoDate,
});

export const requestDecisionSchema = z.object({
  requestId: z.string().uuid(),
  decision: z.enum(["accept", "decline"]),
  response: optionalText(1000),
});

export const recommendationDecisionSchema = z.object({
  recommendationId: z.string().uuid(),
  decision: z.enum(["approve", "decline"]),
  text: optionalText(2000),
});

export function fieldErrorsOf(error: z.ZodError) {
  return z.flattenError(error).fieldErrors as Record<string, string[] | undefined>;
}
