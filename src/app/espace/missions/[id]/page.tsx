import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { requireRole, getOwnOrganization } from "@/lib/session";
import { isUuid } from "@/lib/ids";
import { dateFr, eur } from "@/lib/format";
import { LEVELS } from "@/lib/taxonomy";
import { applicationsOpen } from "@/server/rules";
import { getMissionDetail, listMissionApplications } from "@/server/queries";
import { decideApplicationAction, publishMissionAction } from "@/app/actions/missions";
import { ActionButton } from "@/components/forms/action-button";
import { FundingGauge } from "@/components/funding-gauge";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { ApplicationStatus, KindStatus, LifecycleStatus } from "@/components/ui/status";
import { db } from "@/db";
import { collaborations } from "@/db/schema";
import { eq } from "drizzle-orm";

export const metadata: Metadata = { title: "Gérer la mission" };

export default async function ManageMissionPage({ params, searchParams }: PageProps<"/espace/missions/[id]">) {
  const me = await requireRole("association");
  const { id } = await params;
  const sp = await searchParams;
  if (!isUuid(id)) notFound();
  const [row, org] = await Promise.all([getMissionDetail(id), getOwnOrganization(me.id)]);
  // Ownership check: another association gets a 404 (no existence leak).
  if (!row || !org || row.mission.associationId !== org.id) notFound();
  const m = row.mission;
  const [apps, [collab]] = await Promise.all([
    listMissionApplications(m.id),
    db.select({ id: collaborations.id }).from(collaborations).where(eq(collaborations.missionId, m.id)).limit(1),
  ]);
  const open = applicationsOpen(m);

  return (
    <>
      {sp.cree ? <p className="notice mb-6" role="status">Mission enregistrée{m.lifecycle === "published" ? " et publiée" : " en brouillon"}.</p> : null}
      <PageHeader index="Gérer la mission" title={m.title}
        actions={<>
          <Link href={`/missions/${m.id}`} className="btn btn-outline btn-sm">Page publique</Link>
          {collab ? <Link href={`/espace/collaborations/${collab.id}`} className="btn btn-primary btn-sm">Collaboration</Link> : null}
        </>}>
        <span className="flex flex-wrap gap-2"><KindStatus type={m.type} fundingStatus={m.fundingStatus} /><LifecycleStatus lifecycle={m.lifecycle} /></span>
      </PageHeader>

      {m.lifecycle === "draft" ? (
        <section className="panel mt-6 p-5">
          <p className="text-sm text-fg-2">Brouillon : visible par vous uniquement.</p>
          <div className="mt-3">
            {org.verification === "verified" ? (
              <ActionButton action={publishMissionAction.bind(null, m.id)} label="Publier la mission" />
            ) : (
              <p className="text-sm text-warning">Publication possible après vérification de votre association.</p>
            )}
          </div>
        </section>
      ) : null}

      {m.type === "paid" && m.budgetCents ? (
        <section className="panel mt-6 p-5">
          <h2 className="eyebrow">Financement</h2>
          <div className="mt-3"><FundingGauge funded={row.fundedCents} budget={m.budgetCents} /></div>
          <p className="mt-2 text-sm text-fg-2">
            {m.fundingStatus === "secured" ? "Budget sécurisé : candidatures ouvertes." : `Collecte en cours jusqu’au ${dateFr(m.fundingDeadline)}. Candidatures verrouillées.`}
          </p>
        </section>
      ) : null}

      <section className="mt-10" aria-labelledby="apps">
        <h2 id="apps" className="text-xl">Candidatures <span className="num text-fg-2">({apps.length})</span></h2>
        <p className="mt-1 text-sm text-fg-2">Accepter un candidat attribue l’unique poste, crée la collaboration et clôt les autres candidatures.</p>
        {apps.length ? (
          <ul className="mt-5 flex flex-col gap-3">
            {apps.map((a) => (
              <li key={a.id} className="panel p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold"><Link href={`/talents/${a.professionalId}`} className="link">{a.name}</Link></p>
                    <p className="text-sm text-fg-2">{a.title}{a.level ? ` · ${LEVELS[a.level as keyof typeof LEVELS]}` : ""} · reçue le {dateFr(a.createdAt)}</p>
                  </div>
                  <ApplicationStatus status={a.status} />
                </div>
                <p className="mt-3 whitespace-pre-line text-sm">{a.message}</p>
                <p className="mt-2 text-sm text-fg-2">Disponibilité : {a.availability}</p>
                {a.portfolioUrl ? (
                  <a href={a.portfolioUrl} className="link mt-2 inline-flex items-center gap-1 text-sm" rel="noopener noreferrer nofollow" target="_blank">
                    Réalisation <ExternalLink size={13} aria-hidden="true" /><span className="sr-only">(nouvel onglet)</span>
                  </a>
                ) : null}
                {a.status === "pending" && open ? (
                  <div className="mt-4 flex flex-wrap gap-3 border-t border-line pt-4">
                    <ActionButton action={decideApplicationAction.bind(null, a.id, "accept")} label="Accepter" confirm={`Attribuer la mission à ${a.name} ?`} />
                    <ActionButton action={decideApplicationAction.bind(null, a.id, "reject")} label="Refuser" confirm="Refuser cette candidature ?" className="btn btn-danger btn-sm" />
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-5"><EmptyState title="Aucune candidature pour l’instant.">{m.fundingStatus === "seeking" ? "Les candidatures s’ouvriront quand la mission sera financée." : "Partagez la page publique de la mission."}</EmptyState></div>
        )}
      </section>
      {m.budgetCents ? <p className="num mt-6 text-xs text-fg-2">Budget : {eur(m.budgetCents)} · Devise : {m.currency}</p> : null}
    </>
  );
}
