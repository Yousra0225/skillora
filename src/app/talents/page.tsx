import type { Metadata } from "next";
import { listTalents } from "@/server/queries";
import { TalentCard } from "@/components/talent-card";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Talents" };

export default async function TalentsPage() {
  const talents = await listTalents();
  return (
    <div className="container-x py-10">
      <PageHeader index="Annuaire" title="Talents">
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
