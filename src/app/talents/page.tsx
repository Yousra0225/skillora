import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/db";
import { getCurrentUser } from "@/lib/session";
import { companySeesRecommendations } from "@/lib/plans";
import { listTalents } from "@/server/queries";
import { currentPlan } from "@/server/shared";
import { Gate } from "@/components/gate";
import { TalentCard } from "@/components/talent-card";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Talents" };

const POINTS = [
  "Portfolios d’impact vérifiés par les associations bénéficiaires",
  "Compétences, niveau, disponibilité et causes",
  "Recommandations approuvées (profils Premium)",
];

/** The talent directory is a paid company feature (Connect / Impact). */
export default async function TalentsPage() {
  const me = await getCurrentUser();
  if (!me) {
    return (
      <Gate index="Talents" title="Des talents engagés, à l’expérience vérifiée" reason="signup"
        intro="Chaque mission validée par une association enrichit le portfolio du professionnel. L’annuaire des talents est proposé aux entreprises abonnées."
        points={POINTS} image="/images/talents.jpg" imageAlt="Groupe de jeunes professionnels réunis autour d’un ordinateur" next="/talents" />
    );
  }
  const plan = me.role === "company" ? await currentPlan(db, me) : null;
  if (!plan || !companySeesRecommendations(plan.id)) {
    return (
      <Gate index="Talents" title="L’annuaire des talents" reason={me.role === "company" ? "plan" : "role"}
        intro={
          me.role === "company"
            ? "Votre plan Discover permet de financer des missions. L’annuaire des talents et leurs recommandations sont inclus dans les plans Connect et Impact (simulation, aucun prélèvement)."
            : "L’annuaire est réservé aux entreprises abonnées. Les associations consultent le profil de chaque candidat directement depuis leurs candidatures."
        }
        points={POINTS} image="/images/talents.jpg" imageAlt="Groupe de jeunes professionnels réunis autour d’un ordinateur" next="/talents">
        {me.role === "professional" ? (
          <p className="text-sm">Votre propre profil public : <Link href={`/talents/${me.id}`} className="link">voir mon portfolio</Link>.</p>
        ) : null}
      </Gate>
    );
  }
  const talents = await listTalents();
  return (
    <div className="container-x py-10">
      <PageHeader index={`Annuaire · plan ${plan.name}`} title="Talents">
        Profils publics de professionnels. Les missions affichées sont des réalisations validées par les associations.
      </PageHeader>
      {talents.length ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{talents.map((t) => <TalentCard key={t.id} t={t} />)}</div>
      ) : (
        <div className="mt-8"><EmptyState title="Aucun profil public pour le moment." /></div>
      )}
    </div>
  );
}
