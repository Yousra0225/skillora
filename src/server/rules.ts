// Pure business rules, kept free of I/O so they can be unit-tested.

export type MissionState = {
  lifecycle: "draft" | "published" | "assigned" | "completed" | "cancelled" | "archived";
  fundingStatus: "not_required" | "seeking" | "secured" | "failed" | "refunded";
  type: "skill_donation" | "paid";
  applicationDeadline: string | null;
  fundingDeadline: string | null;
};

export function todayIso(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(now);
}

/** MIS-02: applications open only if published, deadline valid and funding not_required/secured. */
export function applicationsOpen(m: MissionState, now = new Date()): boolean {
  if (m.lifecycle !== "published") return false;
  if (m.fundingStatus !== "not_required" && m.fundingStatus !== "secured") return false;
  if (m.applicationDeadline && m.applicationDeadline < todayIso(now)) return false;
  return true;
}

/** FIN-01: funding is possible only on a published paid mission still seeking funds. */
export function fundingOpen(m: MissionState, now = new Date()): boolean {
  if (m.type !== "paid") return false;
  if (m.lifecycle !== "published") return false;
  if (m.fundingStatus !== "seeking") return false;
  if (m.fundingDeadline && m.fundingDeadline < todayIso(now)) return false;
  return true;
}

export type MissionKind = "skill_donation" | "to_fund" | "funded";

/** Derived public category (MIS-02): don de compétences, mission à financer, mission financée. */
export function missionKind(m: Pick<MissionState, "type" | "fundingStatus">): MissionKind {
  if (m.type === "skill_donation") return "skill_donation";
  return m.fundingStatus === "secured" ? "funded" : "to_fund";
}

export const MISSION_KIND_LABEL: Record<MissionKind, string> = {
  skill_donation: "Don de compétences",
  to_fund: "Mission à financer",
  funded: "Mission financée",
};

/** Coordination fee, charged on top of the amount allocated to the mission (PRD §8). */
export function coordinationFeeCents(amountCents: number, feeBps: number): number {
  return Math.round((amountCents * feeBps) / 10_000);
}

export type FundingCheck =
  | { ok: true; remainingAfter: number; secured: boolean }
  | { ok: false; code: "AMOUNT_INVALID" | "AMOUNT_EXCEEDS_REMAINING"; remaining: number };

export function checkFundingAmount(budgetCents: number, confirmedCents: number, amountCents: number): FundingCheck {
  const remaining = budgetCents - confirmedCents;
  if (!Number.isInteger(amountCents) || amountCents <= 0) return { ok: false, code: "AMOUNT_INVALID", remaining };
  if (amountCents > remaining) return { ok: false, code: "AMOUNT_EXCEEDS_REMAINING", remaining };
  const remainingAfter = remaining - amountCents;
  return { ok: true, remainingAfter, secured: remainingAfter === 0 };
}

/** Deterministic, factual attestation text (REV-01) — never an automatic positive review. */
export function attestationText(input: {
  professionalName: string;
  associationName: string;
  title: string;
  hours: number;
  completedAt: Date;
}): string {
  const date = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "Europe/Paris" }).format(input.completedAt);
  return `${input.associationName} atteste que ${input.professionalName} a livré la mission « ${input.title} » (charge estimée : ${input.hours} h), validée le ${date}.`;
}

/**
 * Factual recommendation draft (REV-01): built only from verified facts, never an
 * invented opinion. The association edits or declines it before anything is public.
 */
export function recommendationDraft(input: {
  professionalName: string;
  associationName: string;
  title: string;
  skills: string[];
  revisions: number;
}): string {
  const skills = input.skills.length ? ` en mobilisant : ${input.skills.join(", ")}` : "";
  const rev =
    input.revisions === 0
      ? "Le livrable a été validé sans demande de correction."
      : `Le livrable a été validé après ${input.revisions} demande${input.revisions > 1 ? "s" : ""} de correction.`;
  return `${input.professionalName} a réalisé « ${input.title} » pour ${input.associationName}${skills}. ${rev} [À compléter par l’association : ce que ce travail a changé pour vous.]`;
}

/** Quota check shared by every write path (SUB-01). */
export function withinQuota(current: number, limit: number): boolean {
  return current < limit;
}
