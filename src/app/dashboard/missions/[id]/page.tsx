import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { requireRole, getOwnOrganization } from "@/lib/session";
import { isUuid } from "@/lib/ids";
import { formatDate, eur } from "@/lib/format";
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

export const metadata: Metadata = { title: "Manage mission" };

export default async function ManageMissionPage({ params, searchParams }: PageProps<"/dashboard/missions/[id]">) {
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
      {sp.created ? <p className="notice mb-6" role="status">Mission saved{m.lifecycle === "published" ? " and published" : " as a draft"}.</p> : null}
      <PageHeader index="Manage mission" title={m.title}
        actions={<>
          <Link href={`/missions/${m.id}`} className="btn btn-outline btn-sm">Public page</Link>
          {collab ? <Link href={`/dashboard/collaborations/${collab.id}`} className="btn btn-primary btn-sm">Collaboration</Link> : null}
        </>}>
        <span className="flex flex-wrap gap-2"><KindStatus type={m.type} fundingStatus={m.fundingStatus} /><LifecycleStatus lifecycle={m.lifecycle} /></span>
      </PageHeader>

      {m.lifecycle === "draft" ? (
        <section className="panel mt-6 p-5">
          <p className="text-sm text-fg-2">Draft: visible only to you.</p>
          <div className="mt-3">
            {org.verification === "verified" ? (
              <ActionButton action={publishMissionAction.bind(null, m.id)} label="Publish mission" />
            ) : (
              <p className="text-sm text-warning">Publishing is possible once your non-profit is verified.</p>
            )}
          </div>
        </section>
      ) : null}

      {m.type === "paid" && m.budgetCents ? (
        <section className="panel mt-6 p-5">
          <h2 className="eyebrow">Funding</h2>
          <div className="mt-3"><FundingGauge funded={row.fundedCents} budget={m.budgetCents} /></div>
          <p className="mt-2 text-sm text-fg-2">
            {m.fundingStatus === "secured" ? "Budget secured: applications are open." : `Fundraising until ${formatDate(m.fundingDeadline)}. Applications are locked.`}
          </p>
        </section>
      ) : null}

      <section className="mt-10" aria-labelledby="apps">
        <h2 id="apps" className="text-xl">Applications <span className="num text-fg-2">({apps.length})</span></h2>
        <p className="mt-1 text-sm text-fg-2">Accepting an applicant fills the single position, creates the collaboration and closes the other applications.</p>
        {apps.length ? (
          <ul className="mt-5 flex flex-col gap-3">
            {apps.map((a) => (
              <li key={a.id} className="panel p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold"><Link href={`/talents/${a.professionalId}`} className="link">{a.name}</Link></p>
                    <p className="text-sm text-fg-2">{a.title}{a.level ? ` · ${LEVELS[a.level as keyof typeof LEVELS]}` : ""} · received {formatDate(a.createdAt)}</p>
                  </div>
                  <ApplicationStatus status={a.status} />
                </div>
                <p className="mt-3 whitespace-pre-line text-sm">{a.message}</p>
                <p className="mt-2 text-sm text-fg-2">Availability: {a.availability}</p>
                {a.portfolioUrl ? (
                  <a href={a.portfolioUrl} className="link mt-2 inline-flex items-center gap-1 text-sm" rel="noopener noreferrer nofollow" target="_blank">
                    Past work <ExternalLink size={13} aria-hidden="true" /><span className="sr-only">(new tab)</span>
                  </a>
                ) : null}
                {a.status === "pending" && open ? (
                  <div className="mt-4 flex flex-wrap gap-3 border-t border-line pt-4">
                    <ActionButton action={decideApplicationAction.bind(null, a.id, "accept")} label="Accept" confirm={`Assign the mission to ${a.name}?`} />
                    <ActionButton action={decideApplicationAction.bind(null, a.id, "reject")} label="Decline" confirm="Decline this application?" className="btn btn-danger btn-sm" />
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-5"><EmptyState title="No applications yet.">{m.fundingStatus === "seeking" ? "Applications will open once the mission is funded." : "Share the mission's public page."}</EmptyState></div>
        )}
      </section>
      {m.budgetCents ? <p className="num mt-6 text-xs text-fg-2">Budget: {eur(m.budgetCents)} · Currency: {m.currency}</p> : null}
    </>
  );
}
