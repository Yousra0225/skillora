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
    .min(min, `${label} : ${min} caractères minimum.`)
    .max(max, `${label} : ${max} caractères maximum.`);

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
  .max(500, "Lien trop long.")
  .url("Lien invalide.")
  .refine((v) => v.startsWith("https://"), "Le lien doit commencer par https://");

const optionalHttpsUrl = z
  .union([z.literal(""), httpsUrl])
  .optional()
  .transform((v) => (v ? v : null));

export const signUpSchema = z.object({
  role: z.enum(["professional", "association", "company"], { error: "Choisissez un rôle." }),
  name: trimmed(2, 80, "Nom"),
  email: z.string().trim().toLowerCase().email("Adresse email invalide.").max(254),
  password: z
    .string()
    .min(12, "Mot de passe : 12 caractères minimum.")
    .max(128, "Mot de passe : 128 caractères maximum."),
  orgName: z.string().trim().max(120).optional(),
  terms: z.literal("on", { error: "Vous devez accepter les conditions d’utilisation." }),
});

export const signInSchema = z.object({
  email: z.string().trim().toLowerCase().email("Adresse email invalide."),
  password: z.string().min(1, "Mot de passe requis.").max(128),
});

// Plan quotas (categories, skills) are enforced server-side in saveProfessionalProfile.
export const professionalProfileSchema = z.object({
  title: trimmed(3, 100, "Titre"),
  bio: z.string().trim().max(1000, "Bio : 1000 caractères maximum."),
  category: z.enum(CATEGORY_SLUGS, { error: "Choisissez une catégorie." }),
  extraCategories: z.array(z.enum(CATEGORY_SLUGS)).max(2),
  skills: z.array(z.string().max(40)).min(1, "Choisissez au moins une compétence.").max(30, "30 compétences maximum."),
  causes: z.array(z.enum(CAUSE_SLUGS)).max(5, "5 causes maximum."),
  languages: z.string().trim().max(120),
  level: z.enum(LEVEL_SLUGS, { error: "Choisissez un niveau." }),
  city: optionalText(80),
  hoursPerWeek: z.coerce.number().int().min(1).max(40).optional().catch(undefined),
  portfolioUrl: optionalHttpsUrl,
  linkedinUrl: optionalHttpsUrl,
  isPublic: z.boolean(),
  recruiterContactConsent: z.boolean(),
});

export const organizationSchema = z.object({
  name: trimmed(2, 120, "Nom"),
  description: z.string().trim().max(2000, "Description : 2000 caractères maximum."),
  city: optionalText(80),
  website: optionalHttpsUrl,
  sector: optionalText(80),
  legalId: optionalText(40),
  representativeTitle: optionalText(80),
  contactEmail: z
    .union([z.literal(""), z.string().trim().toLowerCase().email("Adresse email invalide.").max(254)])
    .optional()
    .transform((v) => (v ? v : null)),
  causes: z.array(z.enum(CAUSE_SLUGS)).max(5, "5 causes maximum."),
});

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date invalide.")
  .optional()
  .or(z.literal(""))
  .transform((v) => (v ? v : null));

export const missionSchema = z
  .object({
    title: trimmed(5, 100, "Titre"),
    summary: trimmed(20, 280, "Résumé"),
    context: trimmed(50, 5000, "Contexte"),
    deliverables: trimmed(10, 2000, "Livrables"),
    successCriteria: z.string().trim().max(2000),
    category: z.enum(CATEGORY_SLUGS, { error: "Choisissez une catégorie." }),
    skills: z.array(z.string()).min(1, "Choisissez au moins une compétence.").max(8, "8 compétences maximum."),
    cause: z.enum(CAUSE_SLUGS, { error: "Choisissez une cause." }),
    level: z.enum(LEVEL_SLUGS, { error: "Choisissez un niveau." }),
    estimatedHours: z.coerce.number({ error: "Nombre d’heures requis." }).int().min(1, "1 h minimum.").max(500, "500 h maximum."),
    durationWeeks: z.coerce.number({ error: "Durée requise." }).int().min(1, "1 semaine minimum.").max(52, "52 semaines maximum."),
    applicationDeadline: isoDate,
    locationMode: z.enum(LOCATION_SLUGS, { error: "Choisissez une modalité." }),
    city: optionalText(80),
    type: z.enum(["skill_donation", "paid"], { error: "Choisissez un type de mission." }),
    budgetEuros: z.string().trim().optional(),
    fundingDeadline: isoDate,
    intent: z.enum(["draft", "publish"]),
  })
  .superRefine((v, ctx) => {
    for (const s of v.skills) {
      if (!isSkillInCategory(v.category, s)) {
        ctx.addIssue({ code: "custom", path: ["skills"], message: "Compétence hors de la catégorie choisie." });
        break;
      }
    }
    if (v.type === "paid") {
      const n = Number((v.budgetEuros ?? "").replace(",", "."));
      if (!Number.isFinite(n) || n < 50 || n > 50000) {
        ctx.addIssue({ code: "custom", path: ["budgetEuros"], message: "Budget entre 50 € et 50 000 €." });
      }
      if (!v.fundingDeadline) {
        ctx.addIssue({ code: "custom", path: ["fundingDeadline"], message: "Date limite de collecte requise." });
      }
    }
  });

export const applicationSchema = z.object({
  missionId: z.string().uuid(),
  message: trimmed(30, 2000, "Motivation"),
  availability: trimmed(3, 200, "Disponibilité"),
  portfolioUrl: optionalHttpsUrl,
  acceptTerms: z.literal("on", { error: "Vous devez accepter les conditions de la mission." }),
});

export const deliverableSchema = z.object({
  collaborationId: z.string().uuid(),
  url: httpsUrl,
  note: z.string().trim().max(2000),
});

export const revisionSchema = z.object({
  collaborationId: z.string().uuid(),
  feedback: trimmed(10, 2000, "Demande de correction"),
});

export const fundingSchema = z.object({
  missionId: z.string().uuid(),
  amountEuros: z.string().trim().min(1, "Montant requis."),
  idempotencyKey: z.string().uuid(),
  isAnonymous: z.boolean(),
});

export const offerSchema = z
  .object({
    title: trimmed(5, 100, "Titre"),
    description: trimmed(50, 5000, "Description"),
    deliverables: trimmed(10, 2000, "Livrables"),
    exclusions: z.string().trim().max(1000),
    prerequisites: z.string().trim().max(1000),
    category: z.enum(CATEGORY_SLUGS, { error: "Choisissez une catégorie." }),
    skills: z.array(z.string()).min(1, "Choisissez au moins une compétence.").max(8, "8 compétences maximum."),
    causes: z.array(z.enum(CAUSE_SLUGS)).max(5, "5 causes maximum."),
    estimatedHours: z.coerce.number({ error: "Nombre d’heures requis." }).int().min(1, "1 h minimum.").max(200, "200 h maximum."),
    deliveryDays: z.coerce.number({ error: "Délai requis." }).int().min(1, "1 jour minimum.").max(120, "120 jours maximum."),
    capacity: z.coerce.number({ error: "Nombre de créneaux requis." }).int().min(1, "1 créneau minimum.").max(20, "20 créneaux maximum."),
    locationMode: z.enum(LOCATION_SLUGS, { error: "Choisissez une modalité." }),
    intent: z.enum(["draft", "publish"]),
  })
  .superRefine((v, ctx) => {
    if (!v.skills.every((s) => isSkillInCategory(v.category, s))) {
      ctx.addIssue({ code: "custom", path: ["skills"], message: "Compétence hors de la catégorie choisie." });
    }
  });

export const serviceRequestSchema = z.object({
  offerId: z.string().uuid(),
  message: trimmed(30, 2000, "Description du besoin"),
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
