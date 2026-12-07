import type { Metadata } from "next";
import Link from "next/link";
import { z } from "zod";
import { CATEGORIES, CAUSES, LOCATION_MODES, CATEGORY_SLUGS, CAUSE_SLUGS, LOCATION_SLUGS, SKILLS } from "@/lib/taxonomy";
import { listPublicMissions, missionCountsByKind } from "@/server/queries";
import { getCurrentUser } from "@/lib/session";
import { Gate } from "@/components/gate";
import { MissionCard } from "@/components/mission-card";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Missions" };

const filtersSchema = z.object({
  q: z.string().trim().max(100).optional().catch(undefined),
  type: z.enum(["skill_donation", "to_fund", "funded"]).optional().catch(undefined),
  category: z.enum(CATEGORY_SLUGS).optional().catch(undefined),
  cause: z.enum(CAUSE_SLUGS).optional().catch(undefined),
  location: z.enum(LOCATION_SLUGS).optional().catch(undefined),
  skill: z.string().max(40).optional().catch(undefined),
  duration: z.enum(["short", "medium", "long"]).optional().catch(undefined),
  sort: z.enum(["recent", "deadline"]).optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(500).catch(1),
});

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

export default async function MissionsPage({ searchParams }: PageProps<"/missions">) {
  const me = await getCurrentUser();
  if (!me) {
    const c = await missionCountsByKind();
    return (
      <Gate
        index="Missions"
        title="Concrete needs, posted by non-profits"
        intro="Non-profits post specific missions: one deliverable, an estimated workload, a deadline. Sign up to browse the catalogue, apply or fund."
        points={[
          `${c.donation} skill donations open for applications`,
          `${c.toFund} paid missions looking for funding`,
          `${c.funded} missions 100% funded, applications open`,
        ]}
        image="/images/benevoles.jpg"
        imageAlt="Non-profit volunteers in action"
        next="/missions"
      />
    );
  }
  const sp = await searchParams;
  const f = filtersSchema.parse({
    q: one(sp.q),
    type: one(sp.type),
    category: one(sp.category),
    cause: one(sp.cause),
    location: one(sp.location),
    skill: one(sp.skill),
    duration: one(sp.duration),
    sort: one(sp.sort),
    page: one(sp.page) ?? 1,
  });
  const { rows, total, pages } = await listPublicMissions({ ...f, kind: f.type });
  const active = Object.entries(f).some(([k, v]) => k !== "page" && v);
  const skillOptions = f.category ? SKILLS[f.category] : null;

  return (
    <div className="container-x py-10">
      <PageHeader index="Catalogue" title="Missions">
        One catalogue for all three types: skill donation, mission to fund, funded mission. Applications for a
        mission to fund open once it reaches 100%.
      </PageHeader>

      <form method="get" role="search" aria-label="Filter missions" className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="field sm:col-span-2">
          <label htmlFor="q" className="label">Search</label>
          <input id="q" name="q" defaultValue={f.q} className="input" placeholder="Title, summary, non-profit…" />
        </div>
        <div className="field">
          <label htmlFor="type" className="label">Type</label>
          <select id="type" name="type" defaultValue={f.type ?? ""} className="select">
            <option value="">All</option>
            <option value="skill_donation">Skill donation</option>
            <option value="to_fund">To fund</option>
            <option value="funded">Funded</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="category" className="label">Category</label>
          <select id="category" name="category" defaultValue={f.category ?? ""} className="select">
            <option value="">All</option>
            {Object.entries(CATEGORIES).map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="cause" className="label">Cause</label>
          <select id="cause" name="cause" defaultValue={f.cause ?? ""} className="select">
            <option value="">All</option>
            {Object.entries(CAUSES).map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="location" className="label">Work mode</label>
          <select id="location" name="location" defaultValue={f.location ?? ""} className="select">
            <option value="">All</option>
            {Object.entries(LOCATION_MODES).map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="duration" className="label">Workload</label>
          <select id="duration" name="duration" defaultValue={f.duration ?? ""} className="select">
            <option value="">All</option>
            <option value="short">Short (≤ 20 h)</option>
            <option value="medium">Medium (21–80 h)</option>
            <option value="long">Long (&gt; 80 h)</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="skill" className="label">Skill</label>
          <select id="skill" name="skill" defaultValue={f.skill ?? ""} className="select" disabled={!skillOptions} aria-describedby="skill-hint">
            <option value="">All</option>
            {skillOptions ? Object.entries(skillOptions).map(([v, l]) => <option key={v} value={v}>{l}</option>) : null}
          </select>
          {!skillOptions ? <span id="skill-hint" className="hint">Choose a category first, then filter.</span> : null}
        </div>
        <div className="field">
          <label htmlFor="sort" className="label">Sort</label>
          <select id="sort" name="sort" defaultValue={f.sort ?? "recent"} className="select">
            <option value="recent">Most recent</option>
            <option value="deadline">Closest deadline</option>
          </select>
        </div>
        <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-4">
          <button type="submit" className="btn btn-secondary">Filter</button>
          {active ? <Link href="/missions" className="btn btn-ghost">Reset</Link> : null}
        </div>
      </form>

      <p className="num mt-8 text-sm text-fg-2" role="status" aria-live="polite">
        {total} mission{total > 1 ? "s" : ""}
      </p>
      {rows.length ? (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((m) => (
            <MissionCard key={m.id} m={m} headingLevel={2} />
          ))}
        </div>
      ) : (
        <div className="mt-4">
          <EmptyState title="No missions match these filters." action={{ href: "/missions", label: "Reset filters" }} />
        </div>
      )}
      <Pagination
        page={f.page}
        pages={pages}
        basePath="/missions"
        params={{ q: f.q, type: f.type, category: f.category, cause: f.cause, location: f.location, skill: f.skill, duration: f.duration, sort: f.sort }}
      />
    </div>
  );
}
