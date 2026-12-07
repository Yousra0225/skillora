import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, ExternalLink } from "lucide-react";
import { db } from "@/db";
import { getCurrentUser } from "@/lib/session";
import { formatDate } from "@/lib/format";
import { companySeesRecommendations, isPremiumPro } from "@/lib/plans";
import { CATEGORIES, CAUSES, LEVELS, skillLabel } from "@/lib/taxonomy";
import { getProfessionalProfile, getPublicPortfolio, listApprovedRecommendations } from "@/server/queries";
import { currentPlan } from "@/server/shared";
import { Gate } from "@/components/gate";
import { Initials } from "@/components/talent-card";
import { EmptyState } from "@/components/ui/empty-state";
import { Status } from "@/components/ui/status";

export async function generateMetadata({ params }: PageProps<"/talents/[id]">): Promise<Metadata> {
  const { id } = await params;
  const p = await getProfessionalProfile(id);
  return { title: p?.role === "professional" ? p.name : "Profile not found" };
}

export default async function TalentPage({ params }: PageProps<"/talents/[id]">) {
  const { id } = await params;
  if (id.length > 64) notFound();
  const [row, me] = await Promise.all([getProfessionalProfile(id), getCurrentUser()]);
  if (!row || row.role !== "professional" || !row.profile) notFound();
  const p = row.profile;
  const isSelf = me?.id === id;
  if (!p.isPublic && !isSelf) notFound();

  const [portfolio, proPlan, viewerPlan] = await Promise.all([
    getPublicPortfolio(id),
    currentPlan(db, { id, role: "professional" }),
    me ? currentPlan(db, me) : Promise.resolve(null),
  ]);
  // Access: the professional, associations (to review candidates), paying companies.
  const allowed = isSelf || me?.role === "association" || (me?.role === "company" && viewerPlan && companySeesRecommendations(viewerPlan.id));
  if (!allowed) {
    return (
      <Gate index="Talent profile" title="Restricted profile" reason={!me ? "signup" : me.role === "company" ? "plan" : "role"}
        intro="Detailed profiles and portfolios can be viewed by non-profits (for their applications) and by companies on the Connect or Impact plan."
        points={["Verified impact portfolio", "Skills and availability", "Approved recommendations"]}
        image="/images/talents.jpg" imageAlt="A group of young professionals gathered around a computer" next={`/talents/${id}`} />
    );
  }
  // REV-01: detailed recommendations are a Premium presentation feature; paying companies only.
  const premium = isPremiumPro(proPlan.id);
  const viewerAllowed = !me || me.role !== "company" || (viewerPlan && companySeesRecommendations(viewerPlan.id));
  const recos = premium && viewerAllowed ? await listApprovedRecommendations(id) : [];
  const recoCount = premium && !viewerAllowed ? (await listApprovedRecommendations(id)).length : 0;
  const hours = portfolio.reduce((s, e) => s + e.hours, 0);

  return (
    <div className="container-x py-10">
      {isSelf && !p.isPublic ? <p className="notice mb-6">Your profile is private: only you can see this page.</p> : null}
      <header className="flex flex-col gap-6 border-b border-line pb-8 sm:flex-row sm:items-center">
        <Initials name={row.name} size="lg" />
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-3xl sm:text-4xl">{row.name}</h1>
            {premium ? <Status tone="red">Premium</Status> : null}
          </div>
          <p className="mt-1 text-lg text-fg-2">{p.title}</p>
          <p className="mt-2 text-sm text-fg-2">
            {[p.category && CATEGORIES[p.category as keyof typeof CATEGORIES], ...p.extraCategories.map((c) => CATEGORIES[c as keyof typeof CATEGORIES]), p.level && LEVELS[p.level as keyof typeof LEVELS], p.city, p.hoursPerWeek ? `${p.hoursPerWeek} h/week` : null]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        <dl className="num grid grid-cols-2 gap-px overflow-hidden rounded-[4px] border border-line bg-line text-center">
          <div className="bg-bg px-5 py-3"><dt className="eyebrow">Missions</dt><dd className="text-2xl font-semibold">{portfolio.length}</dd></div>
          <div className="bg-bg px-5 py-3"><dt className="eyebrow">Hours</dt><dd className="text-2xl font-semibold">{hours}</dd></div>
        </dl>
      </header>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_320px]">
        <div>
          {p.bio ? <p className="max-w-prose whitespace-pre-line text-fg/90">{p.bio}</p> : null}

          <section className="mt-10" aria-labelledby="pf">
            <h2 id="pf" className="text-2xl">Impact portfolio</h2>
            <p className="mt-1 text-sm text-fg-2">Each entry is created automatically when a non-profit approves a deliverable.</p>
            {portfolio.length ? (
              <ol className="mt-5 flex flex-col gap-3">
                {portfolio.map((e) => (
                  <li key={e.id} className="panel p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-lg">{e.title}</h3>
                      <Status tone="green">Verified by the non-profit</Status>
                    </div>
                    <p className="mt-1 text-sm text-fg-2">{e.associationName} · {formatDate(e.completedAt)} · <span className="num">{e.hours} h</span></p>
                    <p className="mt-3 text-sm italic text-fg/80">{e.attestation}</p>
                    <ul className="mt-3 flex flex-wrap gap-1.5">{e.skills.map((s) => <li key={s} className="tag">{skillLabel(s)}</li>)}</ul>
                    {e.deliverableUrl ? (
                      <a href={e.deliverableUrl} className="link mt-3 inline-flex items-center gap-1 text-sm" rel="noopener noreferrer nofollow" target="_blank">
                        Published deliverable <ExternalLink size={13} aria-hidden="true" /><span className="sr-only">(new tab)</span>
                      </a>
                    ) : null}
                  </li>
                ))}
              </ol>
            ) : (
              <div className="mt-5"><EmptyState title="No approved missions yet." /></div>
            )}
          </section>

          <section className="mt-10" aria-labelledby="rec">
            <h2 id="rec" className="text-2xl">Recommendations</h2>
            {recos.length ? (
              <ul className="mt-5 flex flex-col gap-3">
                {recos.map((r) => (
                  <li key={r.id} className="border-l-2 border-primary pl-4">
                    <p className="whitespace-pre-line">{r.text}</p>
                    <p className="mt-2 text-sm text-fg-2">
                      <BadgeCheck size={14} className="mr-1 inline text-success" aria-hidden="true" />
                      {r.associationName}, about “{r.title}” · {formatDate(r.decidedAt)}
                    </p>
                  </li>
                ))}
              </ul>
            ) : recoCount ? (
              <p className="notice mt-4">
                {recoCount} approved recommendation{recoCount > 1 ? "s" : ""}. Their text is reserved for the Connect and Impact company plans.{" "}
                <Link href="/dashboard/subscription" className="link">See plans</Link>
              </p>
            ) : (
              <p className="mt-3 text-sm text-fg-2">
                {premium ? "No recommendations published yet." : "Detailed recommendations are shown on Premium profiles. The factual history above remains public."}
              </p>
            )}
          </section>
        </div>

        <aside className="flex flex-col gap-4">
          <section className="panel p-5">
            <h2 className="eyebrow">Skills</h2>
            <ul className="mt-3 flex flex-wrap gap-1.5">{p.skills.map((s) => <li key={s} className="tag">{skillLabel(s)}</li>)}</ul>
          </section>
          {p.causes.length ? (
            <section className="panel p-5">
              <h2 className="eyebrow">Causes</h2>
              <p className="mt-2 text-sm">{p.causes.map((c) => CAUSES[c as keyof typeof CAUSES] ?? c).join(" · ")}</p>
            </section>
          ) : null}
          {p.languages ? <section className="panel p-5"><h2 className="eyebrow">Languages</h2><p className="mt-2 text-sm">{p.languages}</p></section> : null}
          {p.portfolioUrl || p.linkedinUrl ? (
            <section className="panel p-5">
              <h2 className="eyebrow">Links</h2>
              <ul className="mt-2 grid gap-1 text-sm">
                {p.portfolioUrl ? <li><a className="link" href={p.portfolioUrl} rel="noopener noreferrer nofollow" target="_blank">Portfolio</a></li> : null}
                {p.linkedinUrl ? <li><a className="link" href={p.linkedinUrl} rel="noopener noreferrer nofollow" target="_blank">LinkedIn</a></li> : null}
              </ul>
            </section>
          ) : null}
          <p className="text-xs text-fg-2">
            {p.recruiterContactConsent ? "Open to being contacted by companies (contact feature planned, not available in the demo)." : "Does not wish to be contacted by recruiters."}
          </p>
        </aside>
      </div>
    </div>
  );
}
