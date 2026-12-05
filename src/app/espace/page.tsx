import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/db";
import { requireUser, getOwnOrganization } from "@/lib/session";
import { eur, dateFr } from "@/lib/format";
import {
  associationStats,
  countPendingRecommendations,
  funderStats,
  getProfessionalProfile,
  listAssociationMissions,
  listCollaborations,
  listFundingsBy,
  listMissionsSeekingFunds,
  listProfessionalApplications,
  professionalStats,
} from "@/server/queries";
import { currentPlan } from "@/server/shared";
import { PageHeader } from "@/components/ui/page-header";
import { StatGrid } from "@/components/ui/stat";
import { EmptyState } from "@/components/ui/empty-state";
import { MissionCard } from "@/components/mission-card";
import { ApplicationStatus, CollaborationStatus, LifecycleStatus, VerificationStatus } from "@/components/ui/status";

export const metadata: Metadata = { title: "Mon espace" };

export default async function EspacePage({ searchParams }: PageProps<"/espace">) {
  const me = await requireUser();
  const sp = await searchParams;
  const plan = await currentPlan(db, me);
  const welcome = sp.bienvenue ? (
    <p className="notice mb-6" role="status">Compte créé. Bienvenue {me.name} ! Commencez par compléter votre profil.</p>
  ) : sp.erreur === "acces" ? (
    <p className="notice mb-6" role="alert">Cette page est réservée à un autre type de compte.</p>
  ) : null;

  if (me.role === "professional") {
    const [stats, profile, apps, collabs] = await Promise.all([
      professionalStats(me.id),
      getProfessionalProfile(me.id),
      listProfessionalApplications(me.id),
      listCollaborations({ professionalId: me.id }),
    ]);
    const incomplete = !profile?.profile?.title || !profile.profile.category || !profile.profile.skills.length;
    return (
      <>
        {welcome}
        <PageHeader index={`Professionnel · plan ${plan.name}`} title={`Bonjour ${me.name.split(" ")[0]}`}
          actions={<><Link href="/missions" className="btn btn-primary btn-sm">Trouver une mission</Link><Link href={`/talents/${me.id}`} className="btn btn-outline btn-sm">Mon profil public</Link></>} />
        {incomplete ? (
          <p className="notice mt-6">Profil incomplet : ajoutez un titre, une catégorie et des compétences pour candidater et publier. <Link href="/espace/profil" className="link">Compléter</Link></p>
        ) : null}
        <div className="mt-6">
          <StatGrid items={[
            { label: "Candidatures en attente", value: stats.pendingApplications },
            { label: "Collaborations actives", value: stats.activeCollaborations },
            { label: "Missions validées", value: stats.completed },
            { label: "Heures livrées", value: stats.hours },
            { label: "Demandes à traiter", value: stats.pendingRequests },
            { label: "Prestations actives", value: `${stats.activeOffers}/${plan.limits.activeOffers}` },
          ]} />
        </div>
        <section className="mt-10" aria-labelledby="col"><h2 id="col" className="text-xl">Collaborations</h2>
          {collabs.length ? (
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {collabs.slice(0, 5).map((c) => (
                <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <Link href={`/espace/collaborations/${c.id}`} className="link">{c.snapshot.title}</Link>
                  <span className="flex items-center gap-3 text-sm text-fg-2">{c.associationName}<CollaborationStatus status={c.status} /></span>
                </li>
              ))}
            </ul>
          ) : <div className="mt-4"><EmptyState title="Aucune collaboration en cours." action={{ href: "/missions?type=skill_donation", label: "Voir les dons de compétences" }} /></div>}
        </section>
        <section className="mt-10" aria-labelledby="cand"><h2 id="cand" className="text-xl">Dernières candidatures</h2>
          {apps.length ? (
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {apps.slice(0, 5).map((a) => (
                <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <Link href={`/missions/${a.missionId}`} className="link">{a.missionTitle}</Link>
                  <span className="flex items-center gap-3 text-sm text-fg-2">{dateFr(a.createdAt)}<ApplicationStatus status={a.status} /></span>
                </li>
              ))}
            </ul>
          ) : <div className="mt-4"><EmptyState title="Vous n’avez pas encore candidaté." action={{ href: "/missions", label: "Explorer les missions" }} /></div>}
        </section>
      </>
    );
  }

  if (me.role === "association") {
    const org = await getOwnOrganization(me.id);
    if (!org) return <EmptyState title="Aucune association liée à ce compte." />;
    const [stats, missions, recos] = await Promise.all([
      associationStats(org.id),
      listAssociationMissions(org.id),
      countPendingRecommendations(org.id),
    ]);
    return (
      <>
        {welcome}
        <PageHeader index="Association · gratuit" title={org.name}
          actions={<><Link href="/espace/missions/nouvelle" className="btn btn-primary btn-sm">Publier un besoin</Link><Link href="/prestations" className="btn btn-outline btn-sm">Catalogue des prestations</Link></>}>
          <VerificationStatus status={org.verification} />
        </PageHeader>
        {org.verification !== "verified" ? (
          <p className="notice mt-6">Votre association est en attente de vérification : vous pouvez préparer des brouillons, la publication sera possible après vérification.</p>
        ) : null}
        {recos ? (
          <p className="notice mt-6">{recos} recommandation{recos > 1 ? "s" : ""} à relire et approuver. <Link href="/espace/collaborations" className="link">Voir les collaborations terminées</Link></p>
        ) : null}
        <div className="mt-6">
          <StatGrid items={[
            { label: "Missions publiées", value: stats.published },
            { label: "Brouillons", value: stats.drafts },
            { label: "Candidatures à traiter", value: stats.pendingApplications },
            { label: "Livrables à valider", value: stats.toReview },
            { label: "Réalisations validées", value: stats.completed },
            { label: "Financement reçu", value: eur(stats.raised), hint: "Simulé" },
          ]} />
        </div>
        <section className="mt-10" aria-labelledby="mm">
          <div className="flex items-end justify-between"><h2 id="mm" className="text-xl">Missions</h2><Link href="/espace/missions" className="text-sm text-fg-2 hover:text-fg">Tout voir</Link></div>
          {missions.length ? (
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {missions.slice(0, 6).map((m) => (
                <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <Link href={`/espace/missions/${m.id}`} className="link">{m.title}</Link>
                  <span className="flex items-center gap-3 text-sm text-fg-2">
                    {m.pendingApplications ? <span className="num text-warning">{m.pendingApplications} candidature(s)</span> : null}
                    <LifecycleStatus lifecycle={m.lifecycle} />
                  </span>
                </li>
              ))}
            </ul>
          ) : <div className="mt-4"><EmptyState title="Aucune mission pour l’instant." action={{ href: "/espace/missions/nouvelle", label: "Publier un besoin" }} /></div>}
        </section>
      </>
    );
  }

  // Company
  const [stats, toFund, history, org] = await Promise.all([funderStats(me.id), listMissionsSeekingFunds(3), listFundingsBy(me.id), getOwnOrganization(me.id)]);
  return (
    <>
      {welcome}
      <PageHeader index={`Entreprise · plan ${plan.name}`} title={org?.name ?? me.name}
        actions={<><Link href="/missions?type=to_fund" className="btn btn-primary btn-sm">Financer une mission</Link>{org ? <Link href={`/organisations/${org.id}`} className="btn btn-outline btn-sm">Profil public</Link> : null}</>} />
      <div className="mt-6">
        <StatGrid items={[
          { label: "Montant confirmé", value: eur(stats.total), hint: "Financement simulé" },
          { label: "Missions financées", value: stats.missions },
          { label: "Financées à 100 %", value: stats.secured },
          { label: "Associations soutenues", value: stats.associations },
          { label: "Missions terminées", value: stats.completed },
          { label: "Frais de coordination", value: `${plan.feeBps / 100} %` },
        ]} />
      </div>
      <section className="mt-10" aria-labelledby="tf"><h2 id="tf" className="text-xl">Missions à financer</h2>
        {toFund.length ? <div className="mt-4 grid gap-4 md:grid-cols-3">{toFund.map((m) => <MissionCard key={m.id} m={m} />)}</div>
          : <div className="mt-4"><EmptyState title="Aucune collecte en cours." /></div>}
      </section>
      <section className="mt-10" aria-labelledby="hi"><h2 id="hi" className="text-xl">Derniers financements</h2>
        {history.length ? (
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {history.slice(0, 5).map((f) => (
              <li key={f.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
                <Link href={`/missions/${f.missionId}`} className="link">{f.missionTitle}</Link>
                <span className="num">{eur(f.amountCents)}</span>
              </li>
            ))}
          </ul>
        ) : <div className="mt-4"><EmptyState title="Aucun financement pour l’instant." /></div>}
      </section>
    </>
  );
}
