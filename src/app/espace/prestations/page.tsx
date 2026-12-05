import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/db";
import { requireRole } from "@/lib/session";
import { CATEGORIES } from "@/lib/taxonomy";
import { listOwnOffers } from "@/server/queries";
import { currentPlan } from "@/server/shared";
import { setOfferStatusAction } from "@/app/actions/services";
import { ActionButton } from "@/components/forms/action-button";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { OfferStatus } from "@/components/ui/status";

export const metadata: Metadata = { title: "Mes prestations" };

export default async function MyOffersPage({ searchParams }: PageProps<"/espace/prestations">) {
  const me = await requireRole("professional");
  const sp = await searchParams;
  const [offers, plan] = await Promise.all([listOwnOffers(me.id), currentPlan(db, me)]);
  const active = offers.filter((o) => o.status === "published").length;
  return (
    <>
      {sp.cree ? <p className="notice mb-6" role="status">Prestation enregistrée.</p> : null}
      <PageHeader index="Professionnel" title="Mes prestations" actions={<Link href="/espace/prestations/nouvelle" className="btn btn-primary btn-sm">Nouvelle prestation</Link>}>
        <span className="num">{active} / {plan.limits.activeOffers}</span> prestations actives sur le plan {plan.name}.
        {active >= plan.limits.activeOffers ? <> Quota atteint : <Link href="/espace/abonnement" className="link">passer à Premium</Link> ou mettre une prestation en pause.</> : null}
      </PageHeader>
      {offers.length ? (
        <ul className="mt-6 flex flex-col gap-3">
          {offers.map((o) => (
            <li key={o.id} className="panel flex flex-col gap-3 p-5 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2"><OfferStatus status={o.status} /><span className="eyebrow">{CATEGORIES[o.category as keyof typeof CATEGORIES]}</span></div>
                <p className="mt-2 font-semibold"><Link href={`/prestations/${o.id}`} className="link">{o.title}</Link></p>
                <p className="num text-sm text-fg-2">{o.reserved}/{o.capacity} créneau(x) occupé(s) · {o.estimatedHours} h · {o.deliveryDays} j</p>
              </div>
              {o.status !== "archived" ? (
                <div className="flex flex-wrap gap-2">
                  {o.status !== "published" ? <ActionButton action={setOfferStatusAction.bind(null, o.id, "published")} label="Publier" /> : null}
                  {o.status === "published" ? <ActionButton action={setOfferStatusAction.bind(null, o.id, "paused")} label="Mettre en pause" className="btn btn-outline btn-sm" /> : null}
                  <ActionButton action={setOfferStatusAction.bind(null, o.id, "archived")} label="Archiver" confirm="Archiver définitivement ?" className="btn btn-danger btn-sm" />
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6"><EmptyState title="Aucune prestation." action={{ href: "/espace/prestations/nouvelle", label: "Créer une prestation" }}>Proposez une prestation définie et gratuite : les associations pourront la demander.</EmptyState></div>
      )}
    </>
  );
}
