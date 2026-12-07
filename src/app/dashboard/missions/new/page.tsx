import type { Metadata } from "next";
import { requireRole, getOwnOrganization } from "@/lib/session";
import { MissionForm } from "@/components/forms/mission-form";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = { title: "Post a need" };

export default async function NewMissionPage() {
  const me = await requireRole("association");
  const org = await getOwnOrganization(me.id);
  return (
    <>
      <PageHeader index="Non-profit" title="Post a need">
        One mission = one specific need, one position. Skills must belong to the chosen category.
      </PageHeader>
      <div className="mt-8 max-w-3xl"><MissionForm verified={org?.verification === "verified"} /></div>
    </>
  );
}
