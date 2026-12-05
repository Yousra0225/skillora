import type { Metadata } from "next";
import { requireRole, getOwnOrganization } from "@/lib/session";
import { MissionForm } from "@/components/forms/mission-form";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = { title: "Publier un besoin" };

export default async function NewMissionPage() {
  const me = await requireRole("association");
  const org = await getOwnOrganization(me.id);
  return (
    <>
      <PageHeader index="Association" title="Publier un besoin">
        Une mission = un besoin précis, un poste. Les compétences doivent appartenir à la catégorie choisie.
      </PageHeader>
      <div className="mt-8 max-w-3xl"><MissionForm verified={org?.verification === "verified"} /></div>
    </>
  );
}
