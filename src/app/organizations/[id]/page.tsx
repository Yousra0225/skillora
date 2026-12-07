import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isUuid } from "@/lib/ids";
import { formatDate, eur } from "@/lib/format";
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

export async function generateMetadata({ params }: PageProps<"/organizations/[id]">): Promise<Metadata> {
  const { id } = await params;
  const org = isUuid(id) ? await getPublicOrganization(id) : null;
  return { title: org?.name ?? "Organization not found" };
}

export default async function OrganizationPage({ params }: PageProps<"/organizations/[id]">) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  if (!(await getCurrentUser())) {
    return (
      <Gate
        index="Organization"
        title="Sign in to see this profile"
        intro="Non-profit and company profiles, their missions and their funding are reserved for members."
        points={["Missions and completed work", "Funders and commitments", "Free sign-up"]}
        image="/images/entreprise.jpg"
        imageAlt="A team at work"
        next={`/organizations/${id}`}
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
        <p className="eyebrow">{isAsso ? "Non-profit" : "Company"}{org.sector ? ` · ${org.sector}` : ""}</p>
        <h1 className="mt-3 text-3xl sm:text-5xl">{org.name}</h1>
        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-fg-2">
          <VerificationStatus status={org.verification} />
          {org.city ? <span>{org.city}</span> : null}
          {org.website ? <a href={org.website} className="link" rel="noopener noreferrer nofollow" target="_blank">Website</a> : null}
          <span>Joined {formatDate(org.createdAt)}</span>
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
              <div className="mt-5"><EmptyState title="No published missions." /></div>
            )}
          </section>
          <section className="mt-12 grid gap-8 lg:grid-cols-2">
            <div aria-labelledby="real">
              <h2 id="real" className="text-2xl">Completed work</h2>
              {achievements.length ? (
                <ul className="mt-4 divide-y divide-line border-y border-line">
                  {achievements.map((a) => (
                    <li key={a.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
                      <span>{a.title} — <Link href={`/talents/${a.professionalId}`} className="link">{a.professionalName}</Link></span>
                      <span className="num text-fg-2">{formatDate(a.completedAt)}</span>
                    </li>
                  ))}
                </ul>
              ) : <p className="mt-3 text-sm text-fg-2">No approved work yet.</p>}
            </div>
            <div aria-labelledby="fund">
              <h2 id="fund" className="text-2xl">Funding companies</h2>
              <p className="mt-1 text-xs text-fg-2">Confirmed simulated funding. An official partnership requires mutual agreement.</p>
              {funders.length ? (
                <ul className="mt-4 divide-y divide-line border-y border-line">
                  {funders.map((f) => (
                    <li key={f.companyId} className="flex justify-between gap-2 py-3 text-sm">
                      <Link href={`/organizations/${f.companyId}`} className="link">{f.companyName}</Link>
                      <span className="num">{eur(f.total)}</span>
                    </li>
                  ))}
                </ul>
              ) : <p className="mt-3 text-sm text-fg-2">No company funding yet.</p>}
            </div>
          </section>
        </>
      ) : (
        <section className="mt-10" aria-labelledby="eng">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="eng" className="text-2xl">Engagement portfolio</h2>
            <p className="num text-sm text-fg-2">Confirmed simulated total: <strong className="text-fg">{eur(totalFunded)}</strong></p>
          </div>
          {companyFundings.length ? (
            <div className="table-wrap mt-5">
              <table className="table">
                <thead><tr><th scope="col">Mission</th><th scope="col">Non-profit</th><th scope="col">Amount</th><th scope="col">Date</th></tr></thead>
                <tbody>
                  {companyFundings.map((f) => (
                    <tr key={f.id}>
                      <td><Link href={`/missions/${f.missionId}`} className="link">{f.missionTitle}</Link></td>
                      <td><Link href={`/organizations/${f.associationId}`} className="link">{f.associationName}</Link></td>
                      <td className="num">{eur(f.amountCents)}</td>
                      <td className="num text-fg-2">{formatDate(f.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="mt-5"><EmptyState title="No funding yet." /></div>
          )}
        </section>
      )}
    </div>
  );
}
