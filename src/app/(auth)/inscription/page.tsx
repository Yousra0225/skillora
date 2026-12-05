import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { SignUpForm } from "@/components/forms/auth-forms";

export const metadata: Metadata = { title: "Inscription" };

export default async function SignUpPage({ searchParams }: PageProps<"/inscription">) {
  if (await getCurrentUser()) redirect("/espace");
  const { role } = await searchParams;
  return (
    <div className="container-x grid gap-10 py-12 md:grid-cols-[1fr_1.4fr] md:py-20">
      <div>
        <p className="eyebrow">Inscription</p>
        <h1 className="mt-3 text-4xl sm:text-5xl">Rejoindre SkillDonation</h1>
        <p className="mt-4 max-w-sm text-fg-2">
          Le type de compte est choisi une fois pour toutes. Déjà inscrit·e ?{" "}
          <Link href="/connexion" className="link">Se connecter</Link>.
        </p>
        <ul className="mt-8 grid max-w-sm gap-3 text-sm text-fg-2">
          <li className="border-l-2 border-line pl-3">Les associations sont gratuites.</li>
          <li className="border-l-2 border-line pl-3">Les prestations offertes sont toujours à 0 €.</li>
          <li className="border-l-2 border-line pl-3">
            Vérification des organisations <strong className="text-fg">simulée</strong> en démo.
          </li>
        </ul>
      </div>
      <div className="panel p-6 sm:p-8">
        <SignUpForm defaultRole={typeof role === "string" ? role : undefined} />
      </div>
    </div>
  );
}
