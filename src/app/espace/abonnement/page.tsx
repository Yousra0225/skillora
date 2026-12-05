import type { Metadata } from "next";
import { db } from "@/db";
import { requireUser } from "@/lib/session";
import { dateFr } from "@/lib/format";
import { PLANS_BY_AUDIENCE } from "@/lib/plans";
import { getSubscription } from "@/server/queries";
import { currentPlan } from "@/server/shared";
import { PlanGrid } from "@/components/forms/plan-picker";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = { title: "Abonnement" };

export default async function SubscriptionPage() {
  const me = await requireUser();
  const [plan, sub] = await Promise.all([currentPlan(db, me), getSubscription(me.id)]);
  if (me.role === "association") {
    return (
      <>
        <PageHeader index="Plan" title="Association : accès gratuit" />
        <p className="mt-6 max-w-prose text-fg-2">Toutes les fonctionnalités sont gratuites pour les associations. Aucun abonnement n’est nécessaire.</p>
      </>
    );
  }
  return (
    <>
      <PageHeader index="Simulation, aucun prélèvement" title="Abonnement">
        Plan actuel : <strong className="text-fg">{plan.name}</strong>
        {sub?.renewsAt ? <> · renouvellement simulé le {dateFr(sub.renewsAt)}</> : null}. En cas de baisse de plan, vos données, prestations et collaborations sont conservées ; seules les nouvelles créations au-delà des quotas sont bloquées.
      </PageHeader>
      <div className="mt-8">
        <PlanGrid plans={me.role === "professional" ? PLANS_BY_AUDIENCE.professional : PLANS_BY_AUDIENCE.company} currentPlanId={plan.id} canChange />
      </div>
    </>
  );
}
