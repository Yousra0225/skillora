import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { requireUser } from "@/lib/session";
import { isUuid } from "@/lib/ids";
import { dateFr } from "@/lib/format";
import { skillLabel } from "@/lib/taxonomy";
import { getCollaboration, getRecommendationFor, listDeliverables } from "@/server/queries";
import { validateCollaborationAction } from "@/app/actions/missions";
import { ActionButton } from "@/components/forms/action-button";
import { DeliverableForm, RecommendationForm, RevisionForm } from "@/components/forms/collab-forms";
import { PageHeader } from "@/components/ui/page-header";
import { CollaborationStatus, Status } from "@/components/ui/status";

export const metadata: Metadata = { title: "Collaboration" };

export default async function CollaborationPage({ params }: PageProps<"/espace/collaborations/[id]">) {
  const me = await requireUser();
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const row = await getCollaboration(id);
  // AC07: only the two parties can see a collaboration and its private deliverables.
  if (!row) notFound();
  const c = row.collaboration;
  const isPro = me.id === c.professionalId;
  const isAsso = me.id === row.associationOwnerId;
  if (!isPro && !isAsso) notFound();
  const [deliverables, reco] = await Promise.all([listDeliverables(c.id), getRecommendationFor(c.id)]);
  const nextVersion = (deliverables[0]?.version ?? 0) + 1;

  return (
    <>
      <PageHeader index={c.missionId ? "Collaboration · mission" : "Collaboration · prestation offerte"} title={c.snapshot.title}
        actions={c.missionId ? <Link href={`/missions/${c.missionId}`} className="btn btn-outline btn-sm">Voir la mission</Link> : null}>
        <span className="flex flex-wrap items-center gap-3">
          <CollaborationStatus status={c.status} />
          <span>{row.professionalName} × {row.associationName}</span>
        </span>
      </PageHeader>

      <div className="mt-8 grid gap-8 xl:grid-cols-[1fr_340px]">
        <div className="flex flex-col gap-8">
          {/* Next action, per party and state */}
          {isPro && (c.status === "in_progress" || c.status === "revision_requested") ? (
            <section className="panel p-5" aria-labelledby="dep">
              <h2 id="dep" className="text-lg">{c.status === "revision_requested" ? "Soumettre une nouvelle version" : "Déposer le livrable"}</h2>
              <div className="mt-4"><DeliverableForm collaborationId={c.id} version={nextVersion} /></div>
            </section>
          ) : null}
          {isPro && c.status === "submitted" ? <p className="notice" role="status">Livrable en attente de validation par l’association.</p> : null}
          {isAsso && c.status === "submitted" ? (
            <section className="panel p-5" aria-labelledby="val">
              <h2 id="val" className="text-lg">Examiner le livrable v{deliverables[0]?.version}</h2>
              <p className="mt-1 text-sm text-fg-2">Valider crée l’entrée de portfolio vérifiée et une proposition de recommandation à relire.</p>
              <div className="mt-4">
                <ActionButton action={validateCollaborationAction.bind(null, c.id)} label="Valider la réalisation" confirm="Valider définitivement ce livrable ?" />
              </div>
              <div className="mt-6 border-t border-line pt-6"><RevisionForm collaborationId={c.id} /></div>
            </section>
          ) : null}
          {isAsso && (c.status === "in_progress" || c.status === "revision_requested") ? (
            <p className="notice" role="status">En attente d’un dépôt de livrable par {row.professionalName}.</p>
          ) : null}

          {c.status === "completed" ? (
            <section className="panel border-l-[3px] border-l-success p-5" role="status">
              <h2 className="text-lg">Réalisation validée le {dateFr(c.completedAt)}</h2>
              <p className="mt-1 text-sm text-fg-2">Une entrée vérifiée a été ajoutée au portfolio de {row.professionalName}.</p>
              {isPro ? <Link href={`/talents/${c.professionalId}`} className="link mt-2 inline-block text-sm">Voir mon portfolio</Link> : null}
            </section>
          ) : null}

          {reco ? (
            <section className="panel p-5" aria-labelledby="reco">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id="reco" className="text-lg">Recommandation</h2>
                <Status tone={reco.status === "approved" ? "green" : reco.status === "declined" ? "neutral" : "amber"}>
                  {reco.status === "approved" ? "Publiée" : reco.status === "declined" ? "Non publiée" : "À relire par l’association"}
                </Status>
              </div>
              {isAsso && reco.status === "proposed" ? (
                <div className="mt-4"><RecommendationForm recommendationId={reco.id} draft={reco.draft} /></div>
              ) : reco.status === "approved" ? (
                <p className="mt-3 whitespace-pre-line">{reco.text}</p>
              ) : isPro && reco.status === "proposed" ? (
                <p className="mt-3 text-sm text-fg-2">L’association relit une proposition factuelle. Rien n’est publié sans son approbation.</p>
              ) : null}
            </section>
          ) : null}

          <section aria-labelledby="hist">
            <h2 id="hist" className="text-xl">Historique des livrables</h2>
            {deliverables.length ? (
              <ol className="mt-4 flex flex-col gap-3">
                {deliverables.map((d) => (
                  <li key={d.id} className="panel p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="num font-semibold">Version {d.version}</p>
                      <Status tone={d.status === "accepted" ? "green" : d.status === "revision_requested" ? "red" : "amber"}>
                        {d.status === "accepted" ? "Accepté" : d.status === "revision_requested" ? "Correction demandée" : "En examen"}
                      </Status>
                    </div>
                    <p className="num mt-1 text-xs text-fg-2">{dateFr(d.createdAt)}</p>
                    <a href={d.url} className="link mt-2 inline-flex items-center gap-1 break-all text-sm" rel="noopener noreferrer nofollow" target="_blank">
                      {d.url} <ExternalLink size={13} aria-hidden="true" /><span className="sr-only">(nouvel onglet)</span>
                    </a>
                    {d.note ? <p className="mt-2 whitespace-pre-line text-sm">{d.note}</p> : null}
                    {d.feedback ? <p className="mt-3 border-l-2 border-accent pl-3 text-sm"><strong>Retour de l’association :</strong> {d.feedback}</p> : null}
                  </li>
                ))}
              </ol>
            ) : <p className="mt-3 text-sm text-fg-2">Aucun livrable déposé.</p>}
          </section>
        </div>

        <aside className="panel h-fit p-5">
          <h2 className="eyebrow">Conditions acceptées (instantané)</h2>
          <p className="mt-1 text-xs text-fg-2">Figées à l’acceptation : une modification ultérieure de l’offre ne les change pas.</p>
          <h3 className="mt-4 text-sm font-semibold">Livrables</h3>
          <p className="mt-1 whitespace-pre-line text-sm text-fg/90">{c.snapshot.deliverables}</p>
          {c.snapshot.successCriteria ? <><h3 className="mt-4 text-sm font-semibold">Critères</h3><p className="mt-1 whitespace-pre-line text-sm text-fg/90">{c.snapshot.successCriteria}</p></> : null}
          <p className="num mt-4 text-sm">Charge estimée : {c.snapshot.estimatedHours} h</p>
          <ul className="mt-3 flex flex-wrap gap-1.5">{c.snapshot.skills.map((s) => <li key={s} className="tag">{skillLabel(s)}</li>)}</ul>
        </aside>
      </div>
    </>
  );
}
