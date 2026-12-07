import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/db";
import { getOwnOrganization, requireUser } from "@/lib/session";
import { getProfessionalProfile } from "@/server/queries";
import { currentPlan } from "@/server/shared";
import { OrganizationForm, ProfessionalProfileForm } from "@/components/forms/profile-forms";
import { PageHeader } from "@/components/ui/page-header";
import { VerificationStatus } from "@/components/ui/status";

export const metadata: Metadata = { title: "Profile and settings" };

export default async function ProfilePage() {
  const me = await requireUser();
  if (me.role === "professional") {
    const [row, plan] = await Promise.all([getProfessionalProfile(me.id), currentPlan(db, me)]);
    const p = row?.profile;
    return (
      <>
        <PageHeader index="Settings" title="My professional profile" actions={<Link href={`/talents/${me.id}`} className="btn btn-outline btn-sm">View my public profile</Link>}>
          Account: {me.name} · {me.email} (private).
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
  if (!org) return <p>No organization is linked to this account.</p>;
  return (
    <>
      <PageHeader index="Settings" title={me.role === "association" ? "Non-profit profile" : "Company profile"}
        actions={<Link href={`/organizations/${org.id}`} className="btn btn-outline btn-sm">View public profile</Link>}>
        <span className="flex flex-wrap items-center gap-3">Representative: {me.name} · {me.email} (private) <VerificationStatus status={org.verification} /></span>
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
