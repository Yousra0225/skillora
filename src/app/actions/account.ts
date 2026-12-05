"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/session";
import { fail, toState, type ActionState } from "@/lib/result";
import { fieldErrorsOf, organizationSchema, professionalProfileSchema, recommendationDecisionSchema } from "@/lib/validation";
import { changePlan, decideRecommendation, markNotificationsRead, saveOrganization, saveProfessionalProfile } from "@/server/account";

const INVALID = "Certains champs sont à corriger.";

export async function saveProfileAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const actor = await requireUser();
  const parsed = professionalProfileSchema.safeParse({
    title: fd.get("title"),
    bio: fd.get("bio") ?? "",
    category: fd.get("category"),
    extraCategories: fd.getAll("extraCategories"),
    skills: fd.getAll("skills"),
    causes: fd.getAll("causes"),
    languages: fd.get("languages") ?? "",
    level: fd.get("level"),
    city: fd.get("city") ?? "",
    hoursPerWeek: fd.get("hoursPerWeek") || undefined,
    portfolioUrl: fd.get("portfolioUrl") ?? "",
    linkedinUrl: fd.get("linkedinUrl") ?? "",
    isPublic: fd.get("isPublic") === "on",
    recruiterContactConsent: fd.get("recruiterContactConsent") === "on",
  });
  if (!parsed.success) return fail("VALIDATION", INVALID, fieldErrorsOf(parsed.error));
  try {
    await saveProfessionalProfile(actor, parsed.data);
  } catch (e) {
    return toState(e);
  }
  revalidatePath("/espace/profil");
  revalidatePath(`/talents/${actor.id}`);
  return { ok: true, message: "Profil enregistré." };
}

export async function saveOrganizationAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const actor = await requireUser();
  const parsed = organizationSchema.safeParse({
    name: fd.get("name"),
    description: fd.get("description") ?? "",
    city: fd.get("city") ?? "",
    website: fd.get("website") ?? "",
    sector: fd.get("sector") ?? "",
    legalId: fd.get("legalId") ?? "",
    representativeTitle: fd.get("representativeTitle") ?? "",
    contactEmail: fd.get("contactEmail") ?? "",
    causes: fd.getAll("causes"),
  });
  if (!parsed.success) return fail("VALIDATION", INVALID, fieldErrorsOf(parsed.error));
  try {
    await saveOrganization(actor, parsed.data);
  } catch (e) {
    return toState(e);
  }
  revalidatePath("/espace/profil");
  return { ok: true, message: "Profil de l’organisation enregistré." };
}

export async function changePlanAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const actor = await requireUser();
  try {
    const r = await changePlan(actor, String(fd.get("plan") ?? ""));
    revalidatePath("/espace", "layout");
    const down = r.to.monthlyCents < r.from.monthlyCents;
    return {
      ok: true,
      message: down
        ? `Plan ${r.to.name} activé (simulation). Vos données et collaborations sont conservées ; les nouvelles créations au-delà des quotas sont bloquées.`
        : `Plan ${r.to.name} activé (simulation, aucun prélèvement).`,
    };
  } catch (e) {
    return toState(e);
  }
}

export async function decideRecommendationAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const actor = await requireUser();
  const parsed = recommendationDecisionSchema.safeParse({
    recommendationId: fd.get("recommendationId"),
    decision: fd.get("decision"),
    text: fd.get("text") ?? "",
  });
  if (!parsed.success) return fail("VALIDATION", INVALID, fieldErrorsOf(parsed.error));
  try {
    await decideRecommendation(actor, parsed.data);
  } catch (e) {
    return toState(e);
  }
  revalidatePath("/espace", "layout");
  return {
    ok: true,
    message: parsed.data.decision === "approve" ? "Recommandation publiée sur le profil du professionnel." : "Recommandation déclinée.",
  };
}

export async function markReadAction(id: string | "all") {
  const actor = await requireUser();
  await markNotificationsRead(actor, id);
  revalidatePath("/espace", "layout");
}
