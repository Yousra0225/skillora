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
  "Impact portfolios verified by the beneficiary non-profits",
  "Skills, level, availability and causes",
  "Approved recommendations (Premium profiles)",
];

/** The talent directory is a paid company feature (Connect / Impact). */
export default async function TalentsPage() {
  const me = await getCurrentUser();
  if (!me) {
    return (
      <Gate index="Talents" title="Committed talent with verified experience" reason="signup"
        intro="Every mission approved by a non-profit adds to the professional's portfolio. The talent directory is offered to subscribed companies."
        points={POINTS} image="/images/talents.jpg" imageAlt="A group of young professionals gathered around a computer" next="/talents" />
    );
  }
  const plan = me.role === "company" ? await currentPlan(db, me) : null;
  if (!plan || !companySeesRecommendations(plan.id)) {
    return (
      <Gate index="Talents" title="The talent directory" reason={me.role === "company" ? "plan" : "role"}
        intro={
          me.role === "company"
            ? "Your Discover plan lets you fund missions. The talent directory and recommendations are included in the Connect and Impact plans (simulation, no charge)."
            : "The directory is reserved for subscribed companies. Non-profits can view each applicant's profile directly from their applications."
        }
        points={POINTS} image="/images/talents.jpg" imageAlt="A group of young professionals gathered around a computer" next="/talents">
        {me.role === "professional" ? (
          <p className="text-sm">Your own public profile: <Link href={`/talents/${me.id}`} className="link">view my portfolio</Link>.</p>
        ) : null}
      </Gate>
    );
  }
  const talents = await listTalents();
  return (
    <div className="container-x py-10">
      <PageHeader index={`Directory · ${plan.name} plan`} title="Talents">
        Public profiles of professionals. The missions shown are work approved by non-profits.
      </PageHeader>
      {talents.length ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{talents.map((t) => <TalentCard key={t.id} t={t} />)}</div>
      ) : (
        <div className="mt-8"><EmptyState title="No public profiles yet." /></div>
      )}
    </div>
  );
}
