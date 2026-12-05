import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";
import { getCurrentUser } from "@/lib/session";
import { isUuid } from "@/lib/ids";
import { dateFr, eur } from "@/lib/format";
import { CATEGORIES, CAUSES, LEVELS, LOCATION_MODES, skillLabel } from "@/lib/taxonomy";
import { applicationsOpen, fundingOpen } from "@/server/rules";
import { getApplicationOf, getMissionDetail, getPublicFunders } from "@/server/queries";
import { currentPlan } from "@/server/shared";
import { db } from "@/db";
import { withdrawApplicationAction } from "@/app/actions/missions";
import { Gate } from "@/components/gate";
import { ApplyForm, FundForm } from "@/components/forms/mission-actions";
import { ActionButton } from "@/components/forms/action-button";
import { FundingGauge } from "@/components/funding-gauge";
import { ApplicationStatus, KindStatus, LifecycleStatus, VerificationStatus } from "@/components/ui/status";

export async function generateMetadata({ params }: PageProps<"/missions/[id]">): Promise<Metadata> {
  const { id } = await params;
  if (!isUuid(id)) return { title: "Mission introuvable" };
  const row = await getMissionDetail(id);
  return { title: row ? row.mission.title : "Mission introuvable" };
}

export default async function MissionPage({ params }: PageProps<"/missions/[id]">) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  if (!(await getCurrentUser())) {
    return (
      <Gate
        index="Mission"
        title="Connectez-vous pour voir cette mission"
        intro="Le détail des missions (contexte, livrables, financement, candidature) est réservé aux membres de Skillora. L’inscription est gratuite."
        points={["Candidater en tant que professionnel", "Financer en tant qu’entreprise ou particulier", "Suivre l’avancement jusqu’à la validation"]}
        image="/images/benevoles.jpg"
        imageAlt="Bénévoles d’une association en action"
        next={`/missions/${id}`}
      />
    );
  }
  const [row, me] = await Promise.all([getMissionDetail(id), getCurrentUser()]);
  if (!row) notFound();
  const { mission: m, association: a, fundedCents } = row;
  const isOwner = me?.id === a.ownerId;
  // Drafts are visible to their owner only (404 for anyone else, no existence leak).
  if (m.lifecycle === "draft" && !isOwner) notFound();

  const open = applicationsOpen(m);
  const canFund = fundingOpen(m);
  const [funders, myApplication, plan] = await Promise.all([
    m.type === "paid" ? getPublicFunders(m.id) : Promise.resolve([]),
    me?.role === "professional" ? getApplicationOf(m.id, me.id) : Promise.resolve(null),
    me ? currentPlan(db, me) : Promise.resolve(null),
  ]);
  const remaining = m.budgetCents ? m.budgetCents - fundedCents : 0;

  return (
    <div className="container-x py-8">
      <Link href="/missions" className="inline-flex items-center gap-1 text-sm text-fg-2 hover:text-fg">
        <ArrowLeft size={14} aria-hidden="true" /> Catalogue
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_380px]">
        <article>
          <div className="flex flex-wrap gap-2">
            <KindStatus type={m.type} fundingStatus={m.fundingStatus} />
            <LifecycleStatus lifecycle={m.lifecycle} />
          </div>
          <h1 className="mt-5 text-3xl sm:text-5xl">{m.title}</h1>
          <p className="mt-3 text-fg-2">
            par{" "}
            <Link href={`/organisations/${a.id}`} className="link">
              {a.name}
            </Link>
          </p>
          <p className="mt-6 text-lg">{m.summary}</p>

          <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-[4px] border border-line bg-line sm:grid-cols-4">
            {[
              ["Catégorie", CATEGORIES[m.category as keyof typeof CATEGORIES] ?? m.category],
              ["Cause", CAUSES[m.cause as keyof typeof CAUSES] ?? m.cause],
              ["Niveau", LEVELS[m.level as keyof typeof LEVELS] ?? m.level],
              ["Modalité", `${LOCATION_MODES[m.locationMode as keyof typeof LOCATION_MODES] ?? m.locationMode}${m.city ? ` · ${m.city}` : ""}`],
              ["Charge", `${m.estimatedHours} h`],
              ["Durée", `${m.durationWeeks} sem.`],
              ["Candidatures jusqu’au", dateFr(m.applicationDeadline)],
              ["Rémunération", m.type === "paid" && m.budgetCents ? eur(m.budgetCents) : "Bénévole"],
            ].map(([k, v]) => (
              <div key={k} className="bg-bg p-4">
                <dt className="eyebrow">{k}</dt>
                <dd className="mt-1 text-[0.95rem]">{v}</dd>
              </div>
            ))}
          </dl>

          <section className="mt-10" aria-labelledby="ctx">
            <h2 id="ctx" className="text-xl">Contexte</h2>
            <p className="mt-3 whitespace-pre-line text-fg/90">{m.context}</p>
          </section>
          <section className="mt-8" aria-labelledby="livr">
            <h2 id="livr" className="text-xl">Livrables attendus</h2>
            <p className="mt-3 whitespace-pre-line text-fg/90">{m.deliverables}</p>
          </section>
          {m.successCriteria ? (
            <section className="mt-8" aria-labelledby="crit">
              <h2 id="crit" className="text-xl">Critères de réussite</h2>
              <p className="mt-3 whitespace-pre-line text-fg/90">{m.successCriteria}</p>
            </section>
          ) : null}
          <section className="mt-8" aria-labelledby="comp">
            <h2 id="comp" className="text-xl">Compétences</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {m.skills.map((s) => (
                <li key={s} className="tag">{skillLabel(s)}</li>
              ))}
            </ul>
          </section>

          <section className="panel mt-10 p-5" aria-labelledby="asso">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="asso" className="text-lg">{a.name}</h2>
              <VerificationStatus status={a.verification} />
            </div>
            {a.description ? <p className="mt-2 line-clamp-4 text-sm text-fg-2">{a.description}</p> : null}
            <Link href={`/organisations/${a.id}`} className="link mt-3 inline-block text-sm">Voir le profil de l’association</Link>
          </section>
        </article>

        {/* ── Colonne d’action ─────────────────────────── */}
        <aside className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
          {m.type === "paid" && m.budgetCents ? (
            <section className="panel p-5" aria-labelledby="fin">
              <h2 id="fin" className="eyebrow">Financement</h2>
              <div className="mt-3">
                <FundingGauge funded={fundedCents} budget={m.budgetCents} />
              </div>
              {m.fundingDeadline ? <p className="mt-2 text-sm text-fg-2">Collecte jusqu’au {dateFr(m.fundingDeadline)}</p> : null}
              {m.fundingStatus === "secured" ? <p className="mt-3 text-sm text-success">● Budget sécurisé à 100 %.</p> : null}
            </section>
          ) : null}

          {isOwner ? (
            <section className="panel p-5">
              <p className="text-sm text-fg-2">Vous êtes l’association propriétaire de cette mission.</p>
              <Link href={`/espace/missions/${m.id}`} className="btn btn-primary mt-3 w-full">Gérer la mission</Link>
            </section>
          ) : null}

          {/* Candidature */}
          {!isOwner && m.lifecycle === "published" ? (
            <section className="panel p-5" aria-labelledby="cand">
              <h2 id="cand" className="text-lg">Candidater</h2>
              {m.fundingStatus === "seeking" ? (
                <p className="mt-3 flex gap-2 text-sm text-fg-2">
                  <Lock size={16} className="mt-0.5 shrink-0 text-warning" aria-hidden="true" />
                  Candidatures verrouillées : elles s’ouvriront automatiquement lorsque la mission sera financée à 100 %.
                </p>
              ) : !open ? (
                <p className="mt-3 text-sm text-fg-2">Les candidatures sont fermées pour cette mission.</p>
              ) : !me ? (
                <Link href={`/connexion?next=/missions/${m.id}`} className="btn btn-primary mt-3 w-full">Se connecter pour candidater</Link>
              ) : me.role !== "professional" ? (
                <p className="mt-3 text-sm text-fg-2">Seuls les comptes professionnels peuvent candidater.</p>
              ) : myApplication ? (
                <div className="mt-3 flex flex-col gap-3">
                  <p className="text-sm" role="status">Votre candidature : <ApplicationStatus status={myApplication.status} /></p>
                  {myApplication.status === "pending" ? (
                    <ActionButton
                      action={withdrawApplicationAction.bind(null, myApplication.id)}
                      label="Retirer ma candidature"
                      confirm="Retirer définitivement ?"
                      className="btn btn-danger btn-sm"
                    />
                  ) : null}
                </div>
              ) : (
                <div className="mt-4"><ApplyForm missionId={m.id} /></div>
              )}
            </section>
          ) : null}
          {!isOwner && m.lifecycle === "assigned" ? (
            <p className="panel p-5 text-sm text-fg-2">Mission attribuée : elle reste consultable mais n’accepte plus de candidatures.</p>
          ) : null}

          {/* Financement */}
          {canFund && !isOwner ? (
            <section className="panel p-5" aria-labelledby="financer">
              <h2 id="financer" className="text-lg">Financer cette mission</h2>
              <div className="mt-4">
                {!me ? (
                  <Link href={`/connexion?next=/missions/${m.id}`} className="btn btn-primary w-full">Se connecter pour financer</Link>
                ) : me.role === "association" ? (
                  <p className="text-sm text-fg-2">Le financement est ouvert aux particuliers (comptes professionnels) et aux entreprises.</p>
                ) : (
                  <FundForm missionId={m.id} remainingCents={remaining} allowAnonymous={me.role === "professional"} feeBps={plan?.feeBps ?? 0} />
                )}
              </div>
            </section>
          ) : null}

          {m.type === "paid" ? (
            <section className="panel p-5" aria-labelledby="hist">
              <h2 id="hist" className="eyebrow">Historique des contributions</h2>
              {funders.length ? (
                <ul className="mt-3 divide-y divide-line text-sm">
                  {funders.map((f) => (
                    <li key={f.id} className="flex justify-between gap-3 py-2">
                      <span>{f.companyName ?? (f.isAnonymous ? "Donateur anonyme" : f.funderName)}</span>
                      <span className="num">{eur(f.amountCents)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-fg-2">Aucune contribution pour l’instant.</p>
              )}
            </section>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
