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
        title="Des besoins concrets, publiés par des associations"
        intro="Les associations publient des missions précises : un livrable, une charge estimée, une échéance. Inscrivez-vous pour parcourir le catalogue, candidater ou financer."
        points={[
          `${c.donation} dons de compétences ouverts aux candidatures`,
          `${c.toFund} missions rémunérées en recherche de financement`,
          `${c.funded} missions financées à 100 %, candidatures ouvertes`,
        ]}
        image="/images/benevoles.jpg"
        imageAlt="Bénévoles d’une association en action"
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
        Un seul catalogue pour les trois types : don de compétences, mission à financer, mission financée. Les candidatures
        d’une mission à financer s’ouvrent quand elle atteint 100 %.
      </PageHeader>

      <form method="get" role="search" aria-label="Filtrer les missions" className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="field sm:col-span-2">
          <label htmlFor="q" className="label">Recherche</label>
          <input id="q" name="q" defaultValue={f.q} className="input" placeholder="Titre, résumé, association…" />
        </div>
        <div className="field">
          <label htmlFor="type" className="label">Type</label>
          <select id="type" name="type" defaultValue={f.type ?? ""} className="select">
            <option value="">Tous</option>
            <option value="skill_donation">Don de compétences</option>
            <option value="to_fund">À financer</option>
            <option value="funded">Financée</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="category" className="label">Catégorie</label>
          <select id="category" name="category" defaultValue={f.category ?? ""} className="select">
            <option value="">Toutes</option>
            {Object.entries(CATEGORIES).map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="cause" className="label">Cause</label>
          <select id="cause" name="cause" defaultValue={f.cause ?? ""} className="select">
            <option value="">Toutes</option>
            {Object.entries(CAUSES).map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="location" className="label">Modalité</label>
          <select id="location" name="location" defaultValue={f.location ?? ""} className="select">
            <option value="">Toutes</option>
            {Object.entries(LOCATION_MODES).map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="duration" className="label">Charge</label>
          <select id="duration" name="duration" defaultValue={f.duration ?? ""} className="select">
            <option value="">Toutes</option>
            <option value="short">Courte (≤ 20 h)</option>
            <option value="medium">Moyenne (21–80 h)</option>
            <option value="long">Longue (&gt; 80 h)</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="skill" className="label">Compétence</label>
          <select id="skill" name="skill" defaultValue={f.skill ?? ""} className="select" disabled={!skillOptions} aria-describedby="skill-hint">
            <option value="">Toutes</option>
            {skillOptions ? Object.entries(skillOptions).map(([v, l]) => <option key={v} value={v}>{l}</option>) : null}
          </select>
          {!skillOptions ? <span id="skill-hint" className="hint">Choisissez d’abord une catégorie, puis filtrez.</span> : null}
        </div>
        <div className="field">
          <label htmlFor="sort" className="label">Tri</label>
          <select id="sort" name="sort" defaultValue={f.sort ?? "recent"} className="select">
            <option value="recent">Plus récentes</option>
            <option value="deadline">Échéance la plus proche</option>
          </select>
        </div>
        <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-4">
          <button type="submit" className="btn btn-secondary">Filtrer</button>
          {active ? <Link href="/missions" className="btn btn-ghost">Réinitialiser</Link> : null}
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
          <EmptyState title="Aucune mission ne correspond à ces filtres." action={{ href: "/missions", label: "Réinitialiser les filtres" }} />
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
