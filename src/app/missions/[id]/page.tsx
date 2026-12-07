import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";
import { getCurrentUser } from "@/lib/session";
import { isUuid } from "@/lib/ids";
import { formatDate, eur } from "@/lib/format";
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
  if (!isUuid(id)) return { title: "Mission not found" };
  const row = await getMissionDetail(id);
  return { title: row ? row.mission.title : "Mission not found" };
}

export default async function MissionPage({ params }: PageProps<"/missions/[id]">) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  if (!(await getCurrentUser())) {
    return (
      <Gate
        index="Mission"
        title="Sign in to see this mission"
        intro="Mission details (context, deliverables, funding, applications) are reserved for Skillora members. Signing up is free."
        points={["Apply as a professional", "Fund as a company or an individual", "Track progress until approval"]}
        image="/images/benevoles.jpg"
        imageAlt="Non-profit volunteers in action"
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
            by{" "}
            <Link href={`/organizations/${a.id}`} className="link">
              {a.name}
            </Link>
          </p>
          <p className="mt-6 text-lg">{m.summary}</p>

          <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-[4px] border border-line bg-line sm:grid-cols-4">
            {[
              ["Category", CATEGORIES[m.category as keyof typeof CATEGORIES] ?? m.category],
              ["Cause", CAUSES[m.cause as keyof typeof CAUSES] ?? m.cause],
              ["Level", LEVELS[m.level as keyof typeof LEVELS] ?? m.level],
              ["Work mode", `${LOCATION_MODES[m.locationMode as keyof typeof LOCATION_MODES] ?? m.locationMode}${m.city ? ` · ${m.city}` : ""}`],
              ["Workload", `${m.estimatedHours} h`],
              ["Duration", `${m.durationWeeks} wk`],
              ["Applications until", formatDate(m.applicationDeadline)],
              ["Compensation", m.type === "paid" && m.budgetCents ? eur(m.budgetCents) : "Pro bono"],
            ].map(([k, v]) => (
              <div key={k} className="bg-bg p-4">
                <dt className="eyebrow">{k}</dt>
                <dd className="mt-1 text-[0.95rem]">{v}</dd>
              </div>
            ))}
          </dl>

          <section className="mt-10" aria-labelledby="ctx">
            <h2 id="ctx" className="text-xl">Context</h2>
            <p className="mt-3 whitespace-pre-line text-fg/90">{m.context}</p>
          </section>
          <section className="mt-8" aria-labelledby="livr">
            <h2 id="livr" className="text-xl">Expected deliverables</h2>
            <p className="mt-3 whitespace-pre-line text-fg/90">{m.deliverables}</p>
          </section>
          {m.successCriteria ? (
            <section className="mt-8" aria-labelledby="crit">
              <h2 id="crit" className="text-xl">Success criteria</h2>
              <p className="mt-3 whitespace-pre-line text-fg/90">{m.successCriteria}</p>
            </section>
          ) : null}
          <section className="mt-8" aria-labelledby="comp">
            <h2 id="comp" className="text-xl">Skills</h2>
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
            <Link href={`/organizations/${a.id}`} className="link mt-3 inline-block text-sm">View the non-profit’s profile</Link>
          </section>
        </article>

        {/* ── Action column ─────────────────────────── */}
        <aside className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
          {m.type === "paid" && m.budgetCents ? (
            <section className="panel p-5" aria-labelledby="fin">
              <h2 id="fin" className="eyebrow">Funding</h2>
              <div className="mt-3">
                <FundingGauge funded={fundedCents} budget={m.budgetCents} />
              </div>
              {m.fundingDeadline ? <p className="mt-2 text-sm text-fg-2">Fundraising until {formatDate(m.fundingDeadline)}</p> : null}
              {m.fundingStatus === "secured" ? <p className="mt-3 text-sm text-success">● Budget 100% secured.</p> : null}
            </section>
          ) : null}

          {isOwner ? (
            <section className="panel p-5">
              <p className="text-sm text-fg-2">You are the non-profit that owns this mission.</p>
              <Link href={`/dashboard/missions/${m.id}`} className="btn btn-primary mt-3 w-full">Manage mission</Link>
            </section>
          ) : null}

          {/* Application */}
          {!isOwner && m.lifecycle === "published" ? (
            <section className="panel p-5" aria-labelledby="cand">
              <h2 id="cand" className="text-lg">Apply</h2>
              {m.fundingStatus === "seeking" ? (
                <p className="mt-3 flex gap-2 text-sm text-fg-2">
                  <Lock size={16} className="mt-0.5 shrink-0 text-warning" aria-hidden="true" />
                  Applications are locked: they will open automatically once the mission is 100% funded.
                </p>
              ) : !open ? (
                <p className="mt-3 text-sm text-fg-2">Applications are closed for this mission.</p>
              ) : !me ? (
                <Link href={`/sign-in?next=/missions/${m.id}`} className="btn btn-primary mt-3 w-full">Sign in to apply</Link>
              ) : me.role !== "professional" ? (
                <p className="mt-3 text-sm text-fg-2">Only professional accounts can apply.</p>
              ) : myApplication ? (
                <div className="mt-3 flex flex-col gap-3">
                  <p className="text-sm" role="status">Your application: <ApplicationStatus status={myApplication.status} /></p>
                  {myApplication.status === "pending" ? (
                    <ActionButton
                      action={withdrawApplicationAction.bind(null, myApplication.id)}
                      label="Withdraw my application"
                      confirm="Withdraw permanently?"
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
            <p className="panel p-5 text-sm text-fg-2">Mission assigned: it remains viewable but no longer accepts applications.</p>
          ) : null}

          {/* Funding */}
          {canFund && !isOwner ? (
            <section className="panel p-5" aria-labelledby="financer">
              <h2 id="financer" className="text-lg">Fund this mission</h2>
              <div className="mt-4">
                {!me ? (
                  <Link href={`/sign-in?next=/missions/${m.id}`} className="btn btn-primary w-full">Sign in to fund</Link>
                ) : me.role === "association" ? (
                  <p className="text-sm text-fg-2">Funding is open to individuals (professional accounts) and companies.</p>
                ) : (
                  <FundForm missionId={m.id} remainingCents={remaining} allowAnonymous={me.role === "professional"} feeBps={plan?.feeBps ?? 0} />
                )}
              </div>
            </section>
          ) : null}

          {m.type === "paid" ? (
            <section className="panel p-5" aria-labelledby="hist">
              <h2 id="hist" className="eyebrow">Contribution history</h2>
              {funders.length ? (
                <ul className="mt-3 divide-y divide-line text-sm">
                  {funders.map((f) => (
                    <li key={f.id} className="flex justify-between gap-3 py-2">
                      <span>{f.companyName ?? (f.isAnonymous ? "Anonymous donor" : f.funderName)}</span>
                      <span className="num">{eur(f.amountCents)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-fg-2">No contributions yet.</p>
              )}
            </section>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
