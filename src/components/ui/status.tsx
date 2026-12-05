import { missionKind, MISSION_KIND_LABEL, type MissionKind } from "@/server/rules";

type Tone = "red" | "amber" | "green" | "blue" | "neutral";
const TONE: Record<Tone, string> = {
  red: "text-accent-soft",
  amber: "text-warning",
  green: "text-success",
  blue: "text-info",
  neutral: "text-fg-2",
};
// Shape markers make the status readable without relying on color.
const MARK: Record<Tone, string> = { red: "■", amber: "◩", green: "●", blue: "◆", neutral: "○" };

export function Status({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <span className={`status ${TONE[tone]}`}>
      <span aria-hidden="true">{MARK[tone]}</span>
      {children}
    </span>
  );
}

const KIND_TONE: Record<MissionKind, Tone> = { skill_donation: "red", to_fund: "amber", funded: "green" };

export function KindStatus({ type, fundingStatus }: { type: "skill_donation" | "paid"; fundingStatus: string }) {
  const kind = missionKind({ type, fundingStatus: fundingStatus as never });
  return <Status tone={KIND_TONE[kind]}>{MISSION_KIND_LABEL[kind]}</Status>;
}

const LIFECYCLE: Record<string, [string, Tone]> = {
  draft: ["Brouillon", "neutral"],
  published: ["Publiée", "green"],
  assigned: ["Attribuée", "blue"],
  completed: ["Terminée", "neutral"],
  cancelled: ["Annulée", "red"],
  archived: ["Archivée", "neutral"],
};
export function LifecycleStatus({ lifecycle }: { lifecycle: string }) {
  const [label, tone] = LIFECYCLE[lifecycle] ?? [lifecycle, "neutral"];
  return <Status tone={tone}>{label}</Status>;
}

const APP: Record<string, [string, Tone]> = {
  pending: ["En attente", "amber"],
  accepted: ["Acceptée", "green"],
  rejected: ["Non retenue", "neutral"],
  withdrawn: ["Retirée", "neutral"],
  declined: ["Déclinée", "neutral"],
};
export function ApplicationStatus({ status }: { status: string }) {
  const [label, tone] = APP[status] ?? [status, "neutral"];
  return <Status tone={tone}>{label}</Status>;
}

const COLLAB: Record<string, [string, Tone]> = {
  in_progress: ["En cours", "blue"],
  submitted: ["Livrable à valider", "amber"],
  revision_requested: ["Correction demandée", "red"],
  completed: ["Validée", "green"],
  cancelled: ["Annulée", "neutral"],
};
export function CollaborationStatus({ status }: { status: string }) {
  const [label, tone] = COLLAB[status] ?? [status, "neutral"];
  return <Status tone={tone}>{label}</Status>;
}

const OFFER: Record<string, [string, Tone]> = {
  draft: ["Brouillon", "neutral"],
  published: ["Active", "green"],
  paused: ["En pause", "amber"],
  archived: ["Archivée", "neutral"],
};
export function OfferStatus({ status }: { status: string }) {
  const [label, tone] = OFFER[status] ?? [status, "neutral"];
  return <Status tone={tone}>{label}</Status>;
}

export function VerificationStatus({ status }: { status: string }) {
  if (status === "verified") return <Status tone="green">Vérifiée (démo)</Status>;
  if (status === "rejected") return <Status tone="red">Refusée</Status>;
  return <Status tone="amber">Vérification en attente</Status>;
}
