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

export const metadata: Metadata = { title: "Donated services" };

const schema = z.object({
  q: z.string().trim().max(100).optional().catch(undefined),
  category: z.enum(CATEGORY_SLUGS).optional().catch(undefined),
  cause: z.enum(CAUSE_SLUGS).optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(500).catch(1),
});
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

export default async function OffersPage({ searchParams }: PageProps<"/services">) {
  if (!(await getCurrentUser())) {
    const n = await countPublishedOffers();
    return (
      <Gate
        index="Donated services"
        title="Professionals donating their skills"
        intro="Just like on a services marketplace, each service is clearly defined: deliverables, delivery time, available slots. One difference: they are all €0 and reserved for non-profits."
        points={[`${n} active services right now`, "Verified non-profits send a request in two minutes", "The professional accepts based on their availability: the collaboration starts"]}
        image="/images/binome.jpg"
        imageAlt="Two professionals working together"
        next="/services"
      />
    );
  }
  const sp = await searchParams;
  const f = schema.parse({ q: one(sp.q), category: one(sp.category), cause: one(sp.cause), page: one(sp.page) ?? 1 });
  const { rows, total, pages } = await listPublicOffers(f);
  return (
    <div className="container-x py-10">
      <PageHeader index="Catalogue" title="Donated services">
        Professionals offer well-defined services, always at <strong className="text-fg">€0</strong>. Verified
        non-profits request them; the professional accepts based on their availability.
      </PageHeader>
      <form method="get" role="search" aria-label="Filter services" className="mt-6 grid gap-3 sm:grid-cols-[2fr_1fr_1fr_auto]">
        <div className="field">
          <label htmlFor="q" className="label">Search</label>
          <input id="q" name="q" defaultValue={f.q} className="input" placeholder="Title, description, professional…" />
        </div>
        <div className="field">
          <label htmlFor="category" className="label">Category</label>
          <select id="category" name="category" defaultValue={f.category ?? ""} className="select">
            <option value="">All</option>
            {Object.entries(CATEGORIES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="cause" className="label">Cause</label>
          <select id="cause" name="cause" defaultValue={f.cause ?? ""} className="select">
            <option value="">All</option>
            {Object.entries(CAUSES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        <div className="flex items-end gap-2">
          <button type="submit" className="btn btn-secondary">Filter</button>
          {f.q || f.category || f.cause ? <Link href="/services" className="btn btn-ghost">Reset</Link> : null}
        </div>
      </form>
      <p className="num mt-8 text-sm text-fg-2" role="status">{total} service{total > 1 ? "s" : ""}</p>
      {rows.length ? (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((o) => <OfferCard key={o.id} o={o} />)}
        </div>
      ) : (
        <div className="mt-4"><EmptyState title="No matching services." action={{ href: "/services", label: "Reset" }} /></div>
      )}
      <Pagination page={f.page} pages={pages} basePath="/services" params={{ q: f.q, category: f.category, cause: f.cause }} />
    </div>
  );
}
