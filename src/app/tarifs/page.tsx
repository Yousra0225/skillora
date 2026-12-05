import type { Metadata } from "next";
import Link from "next/link";
import { PLANS_BY_AUDIENCE } from "@/lib/plans";
import { getCurrentUser } from "@/lib/session";
import { PlanGrid } from "@/components/forms/plan-picker";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = { title: "Tarifs" };

export default async function PricingPage() {
  const me = await getCurrentUser();
  return (
    <div className="container-x py-10">
      <PageHeader index="Tarifs" title="Des plans simples, des associations gratuites">
        Tarifs proposés pour la démonstration, non validés commercialement. Aucun prélèvement : l’activation est simulée et
        journalisée. Aucune priorité de candidature n’est vendue.
      </PageHeader>
      {me ? (
        <p className="notice mt-6">
          Pour changer de plan, rendez-vous dans <Link href="/espace/abonnement" className="link">Mon abonnement</Link>.
        </p>
      ) : null}
      <section className="mt-10" aria-labelledby="pros">
        <h2 id="pros" className="mb-4 text-2xl">Professionnels</h2>
        <PlanGrid plans={PLANS_BY_AUDIENCE.professional} canChange={false} />
      </section>
      <section className="mt-12" aria-labelledby="cos">
        <h2 id="cos" className="mb-4 text-2xl">Entreprises</h2>
        <PlanGrid plans={PLANS_BY_AUDIENCE.company} canChange={false} />
      </section>
      <section className="mt-12 panel p-6" aria-labelledby="assos">
        <h2 id="assos" className="text-2xl">Associations</h2>
        <p className="mt-2 text-fg-2">Accès complet et gratuit : publication de besoins, demandes de prestations, validation et suivi des financements.</p>
      </section>
    </div>
  );
}
