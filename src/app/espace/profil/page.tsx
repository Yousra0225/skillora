import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/db";
import { getOwnOrganization, requireUser } from "@/lib/session";
import { getProfessionalProfile } from "@/server/queries";
import { currentPlan } from "@/server/shared";
import { OrganizationForm, ProfessionalProfileForm } from "@/components/forms/profile-forms";
import { PageHeader } from "@/components/ui/page-header";
import { VerificationStatus } from "@/components/ui/status";

export const metadata: Metadata = { title: "Profil et paramètres" };

export default async function ProfilePage() {
  const me = await requireUser();
  if (me.role === "professional") {
    const [row, plan] = await Promise.all([getProfessionalProfile(me.id), currentPlan(db, me)]);
    const p = row?.profile;
    return (
      <>
        <PageHeader index="Paramètres" title="Mon profil professionnel" actions={<Link href={`/talents/${me.id}`} className="btn btn-outline btn-sm">Voir mon profil public</Link>}>
          Compte : {me.name} · {me.email} (privé).
        </PageHeader>
        <div className="mt-8 max-w-3xl">
          <ProfessionalProfileForm
            planName={plan.name}
            limits={{ categories: plan.limits.categories, skills: plan.limits.skills }}
            d={{
              title: p?.title ?? "", bio: p?.bio ?? "", category: p?.category ?? null, extraCategories: p?.extraCategories ?? [],
              skills: p?.skills ?? [], causes: p?.causes ?? [], languages: p?.languages ?? "", level: p?.level ?? null,
              city: p?.city ?? null, hoursPerWeek: p?.hoursPerWeek ?? null, portfolioUrl: p?.portfolioUrl ?? null,
              linkedinUrl: p?.linkedinUrl ?? null, isPublic: p?.isPublic ?? true, recruiterContactConsent: p?.recruiterContactConsent ?? false,
            }}
          />
        </div>
      </>
    );
  }
  const org = await getOwnOrganization(me.id);
  if (!org) return <p>Aucune organisation liée à ce compte.</p>;
  return (
    <>
      <PageHeader index="Paramètres" title={me.role === "association" ? "Profil de l’association" : "Profil de l’entreprise"}
        actions={<Link href={`/organisations/${org.id}`} className="btn btn-outline btn-sm">Voir le profil public</Link>}>
        <span className="flex flex-wrap items-center gap-3">Représentant·e : {me.name} · {me.email} (privé) <VerificationStatus status={org.verification} /></span>
      </PageHeader>
      <div className="mt-8 max-w-3xl">
        <OrganizationForm d={{
          type: org.type, name: org.name, description: org.description, city: org.city, website: org.website, sector: org.sector,
          legalId: org.legalId, representativeTitle: org.representativeTitle, contactEmail: org.contactEmail, causes: org.causes,
        }} />
      </div>
    </>
  );
}
