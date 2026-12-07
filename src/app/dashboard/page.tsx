import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/db";
import { requireUser, getOwnOrganization } from "@/lib/session";
import { eur, formatDate } from "@/lib/format";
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

export const metadata: Metadata = { title: "My dashboard" };

export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const me = await requireUser();
  const sp = await searchParams;
  const plan = await currentPlan(db, me);
  const welcome = sp.welcome ? (
    <p className="notice mb-6" role="status">Account created. Welcome, {me.name}! Start by completing your profile.</p>
  ) : sp.error === "access" ? (
    <p className="notice mb-6" role="alert">This page is reserved for another account type.</p>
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
        <PageHeader index={`Professional · ${plan.name} plan`} title={`Hello ${me.name.split(" ")[0]}`}
          actions={<><Link href="/missions" className="btn btn-primary btn-sm">Find a mission</Link><Link href={`/talents/${me.id}`} className="btn btn-outline btn-sm">My public profile</Link></>} />
        {incomplete ? (
          <p className="notice mt-6">Incomplete profile: add a title, a category and skills to apply and publish. <Link href="/dashboard/profile" className="link">Complete it</Link></p>
        ) : null}
        <div className="mt-6">
          <StatGrid items={[
            { label: "Pending applications", value: stats.pendingApplications },
            { label: "Active collaborations", value: stats.activeCollaborations },
            { label: "Approved missions", value: stats.completed },
            { label: "Hours delivered", value: stats.hours },
            { label: "Requests to handle", value: stats.pendingRequests },
            { label: "Active services", value: `${stats.activeOffers}/${plan.limits.activeOffers}` },
          ]} />
        </div>
        <section className="mt-10" aria-labelledby="col"><h2 id="col" className="text-xl">Collaborations</h2>
          {collabs.length ? (
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {collabs.slice(0, 5).map((c) => (
                <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <Link href={`/dashboard/collaborations/${c.id}`} className="link">{c.snapshot.title}</Link>
                  <span className="flex items-center gap-3 text-sm text-fg-2">{c.associationName}<CollaborationStatus status={c.status} /></span>
                </li>
              ))}
            </ul>
          ) : <div className="mt-4"><EmptyState title="No ongoing collaborations." action={{ href: "/missions?type=skill_donation", label: "See skill donations" }} /></div>}
        </section>
        <section className="mt-10" aria-labelledby="cand"><h2 id="cand" className="text-xl">Latest applications</h2>
          {apps.length ? (
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {apps.slice(0, 5).map((a) => (
                <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <Link href={`/missions/${a.missionId}`} className="link">{a.missionTitle}</Link>
                  <span className="flex items-center gap-3 text-sm text-fg-2">{formatDate(a.createdAt)}<ApplicationStatus status={a.status} /></span>
                </li>
              ))}
            </ul>
          ) : <div className="mt-4"><EmptyState title="You have not applied yet." action={{ href: "/missions", label: "Explore missions" }} /></div>}
        </section>
      </>
    );
  }

  if (me.role === "association") {
    const org = await getOwnOrganization(me.id);
    if (!org) return <EmptyState title="No non-profit is linked to this account." />;
    const [stats, missions, recos] = await Promise.all([
      associationStats(org.id),
      listAssociationMissions(org.id),
      countPendingRecommendations(org.id),
    ]);
    return (
      <>
        {welcome}
        <PageHeader index="Non-profit · free" title={org.name}
          actions={<><Link href="/dashboard/missions/new" className="btn btn-primary btn-sm">Post a need</Link><Link href="/services" className="btn btn-outline btn-sm">Service catalogue</Link></>}>
          <VerificationStatus status={org.verification} />
        </PageHeader>
        {org.verification !== "verified" ? (
          <p className="notice mt-6">Your non-profit is awaiting verification: you can prepare drafts, and publishing will be possible once verified.</p>
        ) : null}
        {recos ? (
          <p className="notice mt-6">{recos} recommendation{recos > 1 ? "s" : ""} to review and approve. <Link href="/dashboard/collaborations" className="link">See completed collaborations</Link></p>
        ) : null}
        <div className="mt-6">
          <StatGrid items={[
            { label: "Published missions", value: stats.published },
            { label: "Drafts", value: stats.drafts },
            { label: "Applications to handle", value: stats.pendingApplications },
            { label: "Deliverables to review", value: stats.toReview },
            { label: "Approved work", value: stats.completed },
            { label: "Funding received", value: eur(stats.raised), hint: "Simulated" },
          ]} />
        </div>
        <section className="mt-10" aria-labelledby="mm">
          <div className="flex items-end justify-between"><h2 id="mm" className="text-xl">Missions</h2><Link href="/dashboard/missions" className="text-sm text-fg-2 hover:text-fg">See all</Link></div>
          {missions.length ? (
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {missions.slice(0, 6).map((m) => (
                <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <Link href={`/dashboard/missions/${m.id}`} className="link">{m.title}</Link>
                  <span className="flex items-center gap-3 text-sm text-fg-2">
                    {m.pendingApplications ? <span className="num text-warning">{m.pendingApplications} application(s)</span> : null}
                    <LifecycleStatus lifecycle={m.lifecycle} />
                  </span>
                </li>
              ))}
            </ul>
          ) : <div className="mt-4"><EmptyState title="No missions yet." action={{ href: "/dashboard/missions/new", label: "Post a need" }} /></div>}
        </section>
      </>
    );
  }

  // Company
  const [stats, toFund, history, org] = await Promise.all([funderStats(me.id), listMissionsSeekingFunds(3), listFundingsBy(me.id), getOwnOrganization(me.id)]);
  return (
    <>
      {welcome}
      <PageHeader index={`Company · ${plan.name} plan`} title={org?.name ?? me.name}
        actions={<><Link href="/missions?type=to_fund" className="btn btn-primary btn-sm">Fund a mission</Link>{org ? <Link href={`/organizations/${org.id}`} className="btn btn-outline btn-sm">Public profile</Link> : null}</>} />
      <div className="mt-6">
        <StatGrid items={[
          { label: "Confirmed amount", value: eur(stats.total), hint: "Simulated funding" },
          { label: "Missions funded", value: stats.missions },
          { label: "100% funded", value: stats.secured },
          { label: "Non-profits supported", value: stats.associations },
          { label: "Missions completed", value: stats.completed },
          { label: "Coordination fee", value: `${plan.feeBps / 100}%` },
        ]} />
      </div>
      <section className="mt-10" aria-labelledby="tf"><h2 id="tf" className="text-xl">Missions to fund</h2>
        {toFund.length ? <div className="mt-4 grid gap-4 md:grid-cols-3">{toFund.map((m) => <MissionCard key={m.id} m={m} />)}</div>
          : <div className="mt-4"><EmptyState title="No ongoing fundraisers." /></div>}
      </section>
      <section className="mt-10" aria-labelledby="hi"><h2 id="hi" className="text-xl">Latest funding</h2>
        {history.length ? (
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {history.slice(0, 5).map((f) => (
              <li key={f.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
                <Link href={`/missions/${f.missionId}`} className="link">{f.missionTitle}</Link>
                <span className="num">{eur(f.amountCents)}</span>
              </li>
            ))}
          </ul>
        ) : <div className="mt-4"><EmptyState title="No funding yet." /></div>}
      </section>
    </>
  );
}
