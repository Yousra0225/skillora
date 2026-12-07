"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { fail, toState, type ActionState } from "@/lib/result";
import { fieldErrorsOf, offerSchema, requestDecisionSchema, serviceRequestSchema } from "@/lib/validation";
import { createOffer, decideRequest, requestService, setOfferStatus, withdrawRequest } from "@/server/services";

const INVALID = "Some fields need to be corrected.";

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
  revalidatePath("/services");
  redirect("/dashboard/services?created=1");
}

export async function setOfferStatusAction(offerId: string, status: "published" | "paused" | "archived"): Promise<ActionState> {
  const actor = await requireUser();
  try {
    await setOfferStatus(actor, offerId, status);
  } catch (e) {
    return toState(e);
  }
  revalidatePath("/dashboard/services");
  revalidatePath("/services");
  const msg = { published: "Service published.", paused: "Service paused.", archived: "Service archived." }[status];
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
  revalidatePath(`/services/${parsed.data.offerId}`);
  return { ok: true, message: "Request sent. The professional has been notified." };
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
  revalidatePath("/dashboard/requests");
  if (collaborationId) redirect(`/dashboard/collaborations/${collaborationId}`);
  return { ok: true, message: "Request declined. The non-profit has been notified." };
}

export async function withdrawRequestAction(requestId: string): Promise<ActionState> {
  const actor = await requireUser();
  try {
    await withdrawRequest(actor, requestId);
  } catch (e) {
    return toState(e);
  }
  revalidatePath("/dashboard/requests");
  return { ok: true, message: "Request withdrawn." };
}
