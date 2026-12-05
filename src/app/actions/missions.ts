"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { fail, toState, type ActionState } from "@/lib/result";
import { eurosToCents } from "@/lib/format";
import {
  applicationSchema,
  deliverableSchema,
  fieldErrorsOf,
  fundingSchema,
  missionSchema,
  revisionSchema,
} from "@/lib/validation";
import {
  applyToMission,
  createMission,
  decideApplication,
  publishMission,
  requestRevision,
  simulateFunding,
  submitDeliverable,
  validateCollaboration,
  withdrawApplication,
} from "@/server/commands";

const INVALID = "Certains champs sont à corriger.";

export async function createMissionAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const actor = await requireUser();
  const parsed = missionSchema.safeParse({
    title: fd.get("title"),
    summary: fd.get("summary"),
    context: fd.get("context"),
    deliverables: fd.get("deliverables"),
    successCriteria: fd.get("successCriteria") ?? "",
    category: fd.get("category"),
    skills: fd.getAll("skills"),
    cause: fd.get("cause"),
    level: fd.get("level"),
    estimatedHours: fd.get("estimatedHours"),
    durationWeeks: fd.get("durationWeeks"),
    applicationDeadline: fd.get("applicationDeadline") ?? "",
    locationMode: fd.get("locationMode"),
    city: fd.get("city") ?? "",
    type: fd.get("type"),
    budgetEuros: fd.get("budgetEuros") ?? "",
    fundingDeadline: fd.get("fundingDeadline") ?? "",
    intent: fd.get("intent"),
  });
  if (!parsed.success) return fail("VALIDATION", INVALID, fieldErrorsOf(parsed.error));
  const v = parsed.data;
  let id: string;
  try {
    id = await createMission(actor, {
      ...v,
      budgetCents: v.type === "paid" ? eurosToCents(v.budgetEuros ?? "") : null,
      publish: v.intent === "publish",
    });
  } catch (e) {
    return toState(e);
  }
  revalidatePath("/missions");
  redirect(`/espace/missions/${id}?cree=1`);
}

export async function publishMissionAction(missionId: string): Promise<ActionState> {
  const actor = await requireUser();
  try {
    await publishMission(actor, missionId);
  } catch (e) {
    return toState(e);
  }
  revalidatePath(`/espace/missions/${missionId}`);
  return { ok: true, message: "Mission publiée : elle est visible dans le catalogue." };
}

export async function applyAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const actor = await requireUser();
  const parsed = applicationSchema.safeParse({
    missionId: fd.get("missionId"),
    message: fd.get("message"),
    availability: fd.get("availability"),
    portfolioUrl: fd.get("portfolioUrl") ?? "",
    acceptTerms: fd.get("acceptTerms"),
  });
  if (!parsed.success) return fail("VALIDATION", INVALID, fieldErrorsOf(parsed.error));
  try {
    await applyToMission(actor, parsed.data);
  } catch (e) {
    return toState(e);
  }
  revalidatePath(`/missions/${parsed.data.missionId}`);
  return { ok: true, message: "Candidature envoyée. L’association a été notifiée." };
}

export async function withdrawApplicationAction(applicationId: string): Promise<ActionState> {
  const actor = await requireUser();
  try {
    const missionId = await withdrawApplication(actor, applicationId);
    revalidatePath(`/missions/${missionId}`);
  } catch (e) {
    return toState(e);
  }
  revalidatePath("/espace");
  return { ok: true, message: "Candidature retirée." };
}

export async function decideApplicationAction(applicationId: string, decision: "accept" | "reject"): Promise<ActionState> {
  const actor = await requireUser();
  let collaborationId: string | null = null;
  try {
    const r = await decideApplication(actor, applicationId, decision);
    collaborationId = r.collaborationId;
    revalidatePath(`/espace/missions/${r.missionId}`);
  } catch (e) {
    return toState(e);
  }
  if (collaborationId) redirect(`/espace/collaborations/${collaborationId}`);
  return { ok: true, message: "Candidature refusée. Le candidat a été notifié." };
}

export async function submitDeliverableAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const actor = await requireUser();
  const parsed = deliverableSchema.safeParse({
    collaborationId: fd.get("collaborationId"),
    url: fd.get("url"),
    note: fd.get("note") ?? "",
  });
  if (!parsed.success) return fail("VALIDATION", INVALID, fieldErrorsOf(parsed.error));
  try {
    await submitDeliverable(actor, parsed.data);
  } catch (e) {
    return toState(e);
  }
  revalidatePath(`/espace/collaborations/${parsed.data.collaborationId}`);
  return { ok: true, message: "Livrable déposé. L’association a été notifiée." };
}

export async function requestRevisionAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const actor = await requireUser();
  const parsed = revisionSchema.safeParse({ collaborationId: fd.get("collaborationId"), feedback: fd.get("feedback") });
  if (!parsed.success) return fail("VALIDATION", INVALID, fieldErrorsOf(parsed.error));
  try {
    await requestRevision(actor, parsed.data);
  } catch (e) {
    return toState(e);
  }
  revalidatePath(`/espace/collaborations/${parsed.data.collaborationId}`);
  return { ok: true, message: "Demande de correction envoyée." };
}

export async function validateCollaborationAction(collaborationId: string): Promise<ActionState> {
  const actor = await requireUser();
  try {
    await validateCollaboration(actor, collaborationId);
  } catch (e) {
    return toState(e);
  }
  revalidatePath(`/espace/collaborations/${collaborationId}`);
  return { ok: true, message: "Réalisation validée. Le portfolio du professionnel a été enrichi." };
}

export async function fundAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const actor = await requireUser();
  const parsed = fundingSchema.safeParse({
    missionId: fd.get("missionId"),
    amountEuros: fd.get("amountEuros"),
    idempotencyKey: fd.get("idempotencyKey"),
    isAnonymous: fd.get("isAnonymous") === "on",
  });
  if (!parsed.success) return fail("VALIDATION", INVALID, fieldErrorsOf(parsed.error));
  const amountCents = eurosToCents(parsed.data.amountEuros);
  if (amountCents === null) return fail("VALIDATION", INVALID, { amountEuros: ["Montant invalide."] });
  try {
    const r = await simulateFunding(actor, { ...parsed.data, amountCents });
    revalidatePath(`/missions/${parsed.data.missionId}`);
    if (r.replayed) return { ok: true, code: "REPLAYED", message: "Ce financement était déjà enregistré : il n’a pas été compté deux fois." };
    return {
      ok: true,
      code: r.secured ? "SECURED" : "CONFIRMED",
      message: r.secured
        ? "Financement simulé confirmé. La mission est financée à 100 % : les candidatures sont ouvertes."
        : "Financement simulé confirmé. Merci : la jauge a été mise à jour.",
    };
  } catch (e) {
    return toState(e);
  }
}
