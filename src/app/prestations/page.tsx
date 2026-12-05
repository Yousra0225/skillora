import type { Metadata } from "next";
import Link from "next/link";
import { z } from "zod";
import { CATEGORIES, CAUSES, CATEGORY_SLUGS, CAUSE_SLUGS } from "@/lib/taxonomy";
import { countPublishedOffers, listPublicOffers } from "@/server/queries";
import { getCurrentUser } from "@/lib/session";
import { Gate } from "@/components/gate";
import { OfferCard } from "@/components/offer-card";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Prestations offertes" };

const schema = z.object({
  q: z.string().trim().max(100).optional().catch(undefined),
  category: z.enum(CATEGORY_SLUGS).optional().catch(undefined),
  cause: z.enum(CAUSE_SLUGS).optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(500).catch(1),
});
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

export default async function OffersPage({ searchParams }: PageProps<"/prestations">) {
  if (!(await getCurrentUser())) {
    const n = await countPublishedOffers();
    return (
      <Gate
        index="Prestations offertes"
        title="Des professionnels offrent leurs compétences"
        intro="Comme sur une marketplace de services, chaque prestation est définie : livrables, délai, créneaux disponibles. Une différence : elles sont toutes à 0 €, réservées aux associations."
        points={[`${n} prestations actives en ce moment`, "Les associations vérifiées envoient une demande en deux minutes", "Le professionnel accepte selon ses créneaux : la collaboration démarre"]}
        image="/images/binome.jpg"
        imageAlt="Deux professionnels travaillant ensemble"
        next="/prestations"
      />
    );
  }
  const sp = await searchParams;
  const f = schema.parse({ q: one(sp.q), category: one(sp.category), cause: one(sp.cause), page: one(sp.page) ?? 1 });
  const { rows, total, pages } = await listPublicOffers(f);
  return (
    <div className="container-x py-10">
      <PageHeader index="Catalogue" title="Prestations offertes">
        Des professionnels proposent des prestations définies, toujours à <strong className="text-fg">0 €</strong>. Les
        associations vérifiées les demandent ; le professionnel accepte selon ses créneaux.
      </PageHeader>
      <form method="get" role="search" aria-label="Filtrer les prestations" className="mt-6 grid gap-3 sm:grid-cols-[2fr_1fr_1fr_auto]">
        <div className="field">
          <label htmlFor="q" className="label">Recherche</label>
          <input id="q" name="q" defaultValue={f.q} className="input" placeholder="Titre, description, professionnel…" />
        </div>
        <div className="field">
          <label htmlFor="category" className="label">Catégorie</label>
          <select id="category" name="category" defaultValue={f.category ?? ""} className="select">
            <option value="">Toutes</option>
            {Object.entries(CATEGORIES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="cause" className="label">Cause</label>
          <select id="cause" name="cause" defaultValue={f.cause ?? ""} className="select">
            <option value="">Toutes</option>
            {Object.entries(CAUSES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        <div className="flex items-end gap-2">
          <button type="submit" className="btn btn-secondary">Filtrer</button>
          {f.q || f.category || f.cause ? <Link href="/prestations" className="btn btn-ghost">Réinitialiser</Link> : null}
        </div>
      </form>
      <p className="num mt-8 text-sm text-fg-2" role="status">{total} prestation{total > 1 ? "s" : ""}</p>
      {rows.length ? (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((o) => <OfferCard key={o.id} o={o} />)}
        </div>
      ) : (
        <div className="mt-4"><EmptyState title="Aucune prestation ne correspond." action={{ href: "/prestations", label: "Réinitialiser" }} /></div>
      )}
      <Pagination page={f.page} pages={pages} basePath="/prestations" params={{ q: f.q, category: f.category, cause: f.cause }} />
    </div>
  );
}
