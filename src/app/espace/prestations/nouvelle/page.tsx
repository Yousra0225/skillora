import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/db";
import { requireRole } from "@/lib/session";
import type { CategorySlug } from "@/lib/taxonomy";
import { getProfessionalProfile } from "@/server/queries";
import { currentPlan } from "@/server/shared";
import { OfferForm } from "@/components/forms/offer-form";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Nouvelle prestation" };

export default async function NewOfferPage() {
  const me = await requireRole("professional");
  const [row, plan] = await Promise.all([getProfessionalProfile(me.id), currentPlan(db, me)]);
  const p = row?.profile;
  const categories = p?.category ? ([p.category, ...p.extraCategories].slice(0, plan.limits.categories) as CategorySlug[]) : [];
  return (
    <>
      <PageHeader index="Professionnel" title="Nouvelle prestation offerte" />
      <div className="mt-8 max-w-3xl">
        {categories.length && p?.title ? <OfferForm categories={categories} /> : (
          <EmptyState title="Profil incomplet." action={{ href: "/espace/profil", label: "Compléter mon profil" }}>Un titre et une catégorie sont nécessaires avant de publier une prestation.</EmptyState>
        )}
      </div>
      <p className="mt-6 text-sm text-fg-2"><Link href="/espace/prestations" className="link">Retour à mes prestations</Link></p>
    </>
  );
}
