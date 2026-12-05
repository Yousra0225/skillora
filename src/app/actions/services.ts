"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { fail, toState, type ActionState } from "@/lib/result";
import { fieldErrorsOf, offerSchema, requestDecisionSchema, serviceRequestSchema } from "@/lib/validation";
import { createOffer, decideRequest, requestService, setOfferStatus, withdrawRequest } from "@/server/services";

const INVALID = "Certains champs sont à corriger.";

export async function createOfferAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const actor = await requireUser();
  const parsed = offerSchema.safeParse({
    title: fd.get("title"),
    description: fd.get("description"),
    deliverables: fd.get("deliverables"),
    exclusions: fd.get("exclusions") ?? "",
    prerequisites: fd.get("prerequisites") ?? "",
    category: fd.get("category"),
    skills: fd.getAll("skills"),
    causes: fd.getAll("causes"),
    estimatedHours: fd.get("estimatedHours"),
    deliveryDays: fd.get("deliveryDays"),
    capacity: fd.get("capacity"),
    locationMode: fd.get("locationMode"),
    intent: fd.get("intent"),
  });
  if (!parsed.success) return fail("VALIDATION", INVALID, fieldErrorsOf(parsed.error));
  const { intent, ...input } = parsed.data;
  try {
    await createOffer(actor, input, intent === "publish");
  } catch (e) {
    return toState(e);
  }
  revalidatePath("/prestations");
  redirect("/espace/prestations?cree=1");
}

export async function setOfferStatusAction(offerId: string, status: "published" | "paused" | "archived"): Promise<ActionState> {
  const actor = await requireUser();
  try {
    await setOfferStatus(actor, offerId, status);
  } catch (e) {
    return toState(e);
  }
  revalidatePath("/espace/prestations");
  revalidatePath("/prestations");
  const msg = { published: "Prestation publiée.", paused: "Prestation mise en pause.", archived: "Prestation archivée." }[status];
  return { ok: true, message: msg };
}

export async function requestServiceAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const actor = await requireUser();
  const parsed = serviceRequestSchema.safeParse({
    offerId: fd.get("offerId"),
    message: fd.get("message"),
    desiredDate: fd.get("desiredDate") ?? "",
  });
  if (!parsed.success) return fail("VALIDATION", INVALID, fieldErrorsOf(parsed.error));
  try {
    await requestService(actor, parsed.data);
  } catch (e) {
    return toState(e);
  }
  revalidatePath(`/prestations/${parsed.data.offerId}`);
  return { ok: true, message: "Demande envoyée. Le professionnel a été notifié." };
}

export async function decideRequestAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const actor = await requireUser();
  const parsed = requestDecisionSchema.safeParse({
    requestId: fd.get("requestId"),
    decision: fd.get("decision"),
    response: fd.get("response") ?? "",
  });
  if (!parsed.success) return fail("VALIDATION", INVALID, fieldErrorsOf(parsed.error));
  let collaborationId: string | null = null;
  try {
    collaborationId = (await decideRequest(actor, parsed.data)).collaborationId;
  } catch (e) {
    return toState(e);
  }
  revalidatePath("/espace/demandes");
  if (collaborationId) redirect(`/espace/collaborations/${collaborationId}`);
  return { ok: true, message: "Demande déclinée. L’association a été notifiée." };
}

export async function withdrawRequestAction(requestId: string): Promise<ActionState> {
  const actor = await requireUser();
  try {
    await withdrawRequest(actor, requestId);
  } catch (e) {
    return toState(e);
  }
  revalidatePath("/espace/demandes");
  return { ok: true, message: "Demande retirée." };
}
