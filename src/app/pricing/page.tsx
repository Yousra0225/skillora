import type { Metadata } from "next";
import Link from "next/link";
import { PLANS_BY_AUDIENCE } from "@/lib/plans";
import { getCurrentUser } from "@/lib/session";
import { PlanGrid } from "@/components/forms/plan-picker";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = { title: "Pricing" };

export default async function PricingPage() {
  const me = await getCurrentUser();
  return (
    <div className="container-x py-10">
      <PageHeader index="Pricing" title="Simple plans, free for non-profits">
        Prices proposed for the demo, not commercially validated. No charge: activation is simulated and
        logged. Application priority is never sold.
      </PageHeader>
      {me ? (
        <p className="notice mt-6">
          To change your plan, go to <Link href="/dashboard/subscription" className="link">My subscription</Link>.
        </p>
      ) : null}
      <section className="mt-10" aria-labelledby="pros">
        <h2 id="pros" className="mb-4 text-2xl">Professionals</h2>
        <PlanGrid plans={PLANS_BY_AUDIENCE.professional} canChange={false} />
      </section>
      <section className="mt-12" aria-labelledby="cos">
        <h2 id="cos" className="mb-4 text-2xl">Companies</h2>
        <PlanGrid plans={PLANS_BY_AUDIENCE.company} canChange={false} />
      </section>
      <section className="mt-12 panel p-6" aria-labelledby="assos">
        <h2 id="assos" className="text-2xl">Non-profits</h2>
        <p className="mt-2 text-fg-2">Full access, free of charge: posting needs, requesting services, approving work and tracking funding.</p>
      </section>
    </div>
  );
}
