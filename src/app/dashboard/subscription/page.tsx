import type { Metadata } from "next";
import { db } from "@/db";
import { requireUser } from "@/lib/session";
import { formatDate } from "@/lib/format";
import { PLANS_BY_AUDIENCE } from "@/lib/plans";
import { getSubscription } from "@/server/queries";
import { currentPlan } from "@/server/shared";
import { PlanGrid } from "@/components/forms/plan-picker";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = { title: "Subscription" };

export default async function SubscriptionPage() {
  const me = await requireUser();
  const [plan, sub] = await Promise.all([currentPlan(db, me), getSubscription(me.id)]);
  if (me.role === "association") {
    return (
      <>
        <PageHeader index="Plan" title="Non-profit: free access" />
        <p className="mt-6 max-w-prose text-fg-2">All features are free for non-profits. No subscription is needed.</p>
      </>
    );
  }
  return (
    <>
      <PageHeader index="Simulation, no charge" title="Subscription">
        Current plan: <strong className="text-fg">{plan.name}</strong>
        {sub?.renewsAt ? <> · simulated renewal on {formatDate(sub.renewsAt)}</> : null}. If you downgrade, your data, services and collaborations are kept; only new items beyond the quotas are blocked.
      </PageHeader>
      <div className="mt-8">
        <PlanGrid plans={me.role === "professional" ? PLANS_BY_AUDIENCE.professional : PLANS_BY_AUDIENCE.company} currentPlanId={plan.id} canChange />
      </div>
    </>
  );
}
