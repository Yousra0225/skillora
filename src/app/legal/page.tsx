import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = { title: "Mentions, CGU et confidentialité" };

export default function LegalPage() {
  return (
    <div className="container-x max-w-3xl py-10">
      <PageHeader index="Démonstration" title="Mentions, conditions et confidentialité">
        Version minimale rédigée pour une démonstration de hackathon. Elle ne constitue pas un document juridique validé.
      </PageHeader>
      <div className="mt-8 flex flex-col gap-8 text-fg/90">
        <section><h2 className="text-xl">Nature du service</h2><p className="mt-2">{BRAND.name} est un prototype. Les organisations, personnes, missions et montants présents sont fictifs. Aucune transaction financière réelle n’est effectuée : financements et abonnements sont simulés et marqués comme tels en base de données.</p></section>
        <section><h2 className="text-xl">Conditions d’utilisation</h2><p className="mt-2">Les prestations offertes sont gratuites. Le service ne constitue ni une mise à disposition de salariés, ni un mécénat de compétences, ni un service de bénévolat généraliste. La vérification des associations est simulée et ne vaut pas contrôle légal. Aucun avantage fiscal n’est garanti.</p></section>
        <section><h2 className="text-xl">Données personnelles</h2><p className="mt-2">Données collectées : nom affiché, email, mot de passe (haché par la bibliothèque d’authentification, jamais stocké en clair), informations de profil saisies volontairement. Email et téléphone ne sont jamais publiés. La visibilité du profil et le consentement au contact recruteur sont réglables dans votre espace. Aucun cookie publicitaire ; seul un cookie de session est utilisé.</p></section>
        <section><h2 className="text-xl">Limites connues</h2><p className="mt-2">L’envoi d’emails (vérification, récupération de mot de passe) n’est pas configuré dans cette démo. L’export et la suppression de compte sont prévus et ne sont pas encore disponibles en libre-service.</p></section>
      </div>
    </div>
  );
}
