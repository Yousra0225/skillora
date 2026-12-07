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

export const metadata: Metadata = { title: "My services" };

export default async function MyOffersPage({ searchParams }: PageProps<"/dashboard/services">) {
  const me = await requireRole("professional");
  const sp = await searchParams;
  const [offers, plan] = await Promise.all([listOwnOffers(me.id), currentPlan(db, me)]);
  const active = offers.filter((o) => o.status === "published").length;
  return (
    <>
      {sp.created ? <p className="notice mb-6" role="status">Service saved.</p> : null}
      <PageHeader index="Professional" title="My services" actions={<Link href="/dashboard/services/new" className="btn btn-primary btn-sm">New service</Link>}>
        <span className="num">{active} / {plan.limits.activeOffers}</span> active services on the {plan.name} plan.
        {active >= plan.limits.activeOffers ? <> Quota reached: <Link href="/dashboard/subscription" className="link">upgrade to Premium</Link> or pause a service.</> : null}
      </PageHeader>
      {offers.length ? (
        <ul className="mt-6 flex flex-col gap-3">
          {offers.map((o) => (
            <li key={o.id} className="panel flex flex-col gap-3 p-5 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2"><OfferStatus status={o.status} /><span className="eyebrow">{CATEGORIES[o.category as keyof typeof CATEGORIES]}</span></div>
                <p className="mt-2 font-semibold"><Link href={`/services/${o.id}`} className="link">{o.title}</Link></p>
                <p className="num text-sm text-fg-2">{o.reserved}/{o.capacity} slot(s) taken · {o.estimatedHours} h · {o.deliveryDays} d</p>
              </div>
              {o.status !== "archived" ? (
                <div className="flex flex-wrap gap-2">
                  {o.status !== "published" ? <ActionButton action={setOfferStatusAction.bind(null, o.id, "published")} label="Publish" /> : null}
                  {o.status === "published" ? <ActionButton action={setOfferStatusAction.bind(null, o.id, "paused")} label="Pause" className="btn btn-outline btn-sm" /> : null}
                  <ActionButton action={setOfferStatusAction.bind(null, o.id, "archived")} label="Archive" confirm="Archive permanently?" className="btn btn-danger btn-sm" />
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6"><EmptyState title="No services yet." action={{ href: "/dashboard/services/new", label: "Create a service" }}>Offer a well-defined, free service: non-profits will be able to request it.</EmptyState></div>
      )}
    </>
  );
}
