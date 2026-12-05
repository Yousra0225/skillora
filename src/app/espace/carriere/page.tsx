import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/db";
import { requireRole } from "@/lib/session";
import { isPremiumPro } from "@/lib/plans";
import { getProfessionalProfile, listPublicMissions } from "@/server/queries";
import { currentPlan } from "@/server/shared";
import { MissionCard } from "@/components/mission-card";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Vue carrière" };

/** Premium: missions still seeking funds in the professional's categories (future paid missions). */
export default async function CareerPage() {
  const me = await requireRole("professional");
  const [plan, row] = await Promise.all([currentPlan(db, me), getProfessionalProfile(me.id)]);
  const premium = isPremiumPro(plan.id);
  const cats = row?.profile?.category ? [row.profile.category, ...row.profile.extraCategories] : [];
  const lists = premium ? await Promise.all(cats.map((c) => listPublicMissions({ page: 1, kind: "to_fund", category: c }))) : [];
  const missions = lists.flatMap((l) => l.rows);
  return (
    <>
      <PageHeader index="Premium" title="Vue carrière">
        Les futures missions rémunérées de vos catégories, encore en collecte. Les pages restent publiques pour tous ; cette vue les regroupe pour vous. Aucune candidature anticipée n’est possible.
      </PageHeader>
      {!premium ? (
        <div className="mt-6"><EmptyState title="Fonction réservée au plan Premium." action={{ href: "/espace/abonnement", label: "Voir Premium (simulation)" }}>Les missions à financer restent consultables dans le <Link href="/missions?type=to_fund" className="link">catalogue public</Link>.</EmptyState></div>
      ) : missions.length ? (
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{missions.map((m) => <MissionCard key={m.id} m={m} />)}</div>
      ) : (
        <div className="mt-6"><EmptyState title="Aucune mission en collecte dans vos catégories." /></div>
      )}
      {premium ? <p className="mt-6 text-sm text-fg-2">Alertes email : prévues, non disponibles dans la démo. Vous êtes notifié·e dans l’application quand une mission que vous avez financée atteint 100 %.</p> : null}
    </>
  );
}
