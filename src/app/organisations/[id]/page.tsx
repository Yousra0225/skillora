import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isUuid } from "@/lib/ids";
import { dateFr, eur } from "@/lib/format";
import { CAUSES } from "@/lib/taxonomy";
import {
  getPublicOrganization,
  listAssociationAchievements,
  listAssociationFunders,
  listCompanyFundings,
  listOrganizationPublicMissions,
} from "@/server/queries";
import { getCurrentUser } from "@/lib/session";
import { Gate } from "@/components/gate";
import { MissionCard } from "@/components/mission-card";
import { EmptyState } from "@/components/ui/empty-state";
import { VerificationStatus } from "@/components/ui/status";

export async function generateMetadata({ params }: PageProps<"/organisations/[id]">): Promise<Metadata> {
  const { id } = await params;
  const org = isUuid(id) ? await getPublicOrganization(id) : null;
  return { title: org?.name ?? "Organisation introuvable" };
}

export default async function OrganizationPage({ params }: PageProps<"/organisations/[id]">) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  if (!(await getCurrentUser())) {
    return (
      <Gate
        index="Organisation"
        title="Connectez-vous pour voir ce profil"
        intro="Les profils des associations et des entreprises, leurs missions et leurs financements sont réservés aux membres."
        points={["Missions et réalisations", "Financeurs et engagements", "Inscription gratuite"]}
        image="/images/entreprise.jpg"
        imageAlt="Équipe au travail"
        next={`/organisations/${id}`}
      />
    );
  }
  const org = await getPublicOrganization(id);
  if (!org) notFound();
  const isAsso = org.type === "association";
  const [missions, achievements, funders, companyFundings] = await Promise.all([
    isAsso ? listOrganizationPublicMissions(id) : Promise.resolve([]),
    isAsso ? listAssociationAchievements(id) : Promise.resolve([]),
    isAsso ? listAssociationFunders(id) : Promise.resolve([]),
    isAsso ? Promise.resolve([]) : listCompanyFundings(id),
  ]);
  const totalFunded = companyFundings.reduce((s, f) => s + f.amountCents, 0);

  return (
    <div className="container-x py-10">
      <header className="border-b border-line pb-8">
        <p className="eyebrow">{isAsso ? "Association" : "Entreprise"}{org.sector ? ` · ${org.sector}` : ""}</p>
        <h1 className="mt-3 text-3xl sm:text-5xl">{org.name}</h1>
        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-fg-2">
          <VerificationStatus status={org.verification} />
          {org.city ? <span>{org.city}</span> : null}
          {org.website ? <a href={org.website} className="link" rel="noopener noreferrer nofollow" target="_blank">Site web</a> : null}
          <span>Inscrite le {dateFr(org.createdAt)}</span>
        </div>
        {org.description ? <p className="mt-6 max-w-3xl whitespace-pre-line text-fg/90">{org.description}</p> : null}
        {org.causes.length ? (
          <ul className="mt-4 flex flex-wrap gap-1.5">{org.causes.map((c) => <li key={c} className="tag">{CAUSES[c as keyof typeof CAUSES] ?? c}</li>)}</ul>
        ) : null}
      </header>

      {isAsso ? (
        <>
          <section className="mt-10" aria-labelledby="miss">
            <h2 id="miss" className="text-2xl">Missions</h2>
            {missions.length ? (
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{missions.map((m) => <MissionCard key={m.id} m={m} />)}</div>
            ) : (
              <div className="mt-5"><EmptyState title="Aucune mission publiée." /></div>
            )}
          </section>
          <section className="mt-12 grid gap-8 lg:grid-cols-2">
            <div aria-labelledby="real">
              <h2 id="real" className="text-2xl">Réalisations</h2>
              {achievements.length ? (
                <ul className="mt-4 divide-y divide-line border-y border-line">
                  {achievements.map((a) => (
                    <li key={a.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
                      <span>{a.title} — <Link href={`/talents/${a.professionalId}`} className="link">{a.professionalName}</Link></span>
                      <span className="num text-fg-2">{dateFr(a.completedAt)}</span>
                    </li>
                  ))}
                </ul>
              ) : <p className="mt-3 text-sm text-fg-2">Aucune réalisation validée pour l’instant.</p>}
            </div>
            <div aria-labelledby="fund">
              <h2 id="fund" className="text-2xl">Entreprises financeuses</h2>
              <p className="mt-1 text-xs text-fg-2">Financements simulés confirmés. Partenariat officiel soumis à accord mutuel.</p>
              {funders.length ? (
                <ul className="mt-4 divide-y divide-line border-y border-line">
                  {funders.map((f) => (
                    <li key={f.companyId} className="flex justify-between gap-2 py-3 text-sm">
                      <Link href={`/organisations/${f.companyId}`} className="link">{f.companyName}</Link>
                      <span className="num">{eur(f.total)}</span>
                    </li>
                  ))}
                </ul>
              ) : <p className="mt-3 text-sm text-fg-2">Aucun financement d’entreprise pour l’instant.</p>}
            </div>
          </section>
        </>
      ) : (
        <section className="mt-10" aria-labelledby="eng">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="eng" className="text-2xl">Portfolio d’engagement</h2>
            <p className="num text-sm text-fg-2">Total simulé confirmé : <strong className="text-fg">{eur(totalFunded)}</strong></p>
          </div>
          {companyFundings.length ? (
            <div className="table-wrap mt-5">
              <table className="table">
                <thead><tr><th scope="col">Mission</th><th scope="col">Association</th><th scope="col">Montant</th><th scope="col">Date</th></tr></thead>
                <tbody>
                  {companyFundings.map((f) => (
                    <tr key={f.id}>
                      <td><Link href={`/missions/${f.missionId}`} className="link">{f.missionTitle}</Link></td>
                      <td><Link href={`/organisations/${f.associationId}`} className="link">{f.associationName}</Link></td>
                      <td className="num">{eur(f.amountCents)}</td>
                      <td className="num text-fg-2">{dateFr(f.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="mt-5"><EmptyState title="Aucun financement pour l’instant." /></div>
          )}
        </section>
      )}
    </div>
  );
}
