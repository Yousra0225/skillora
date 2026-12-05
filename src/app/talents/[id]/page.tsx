import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, ExternalLink } from "lucide-react";
import { db } from "@/db";
import { getCurrentUser } from "@/lib/session";
import { dateFr } from "@/lib/format";
import { companySeesRecommendations, isPremiumPro } from "@/lib/plans";
import { CATEGORIES, CAUSES, LEVELS, skillLabel } from "@/lib/taxonomy";
import { getProfessionalProfile, getPublicPortfolio, listApprovedRecommendations } from "@/server/queries";
import { currentPlan } from "@/server/shared";
import { Gate } from "@/components/gate";
import { Initials } from "@/components/talent-card";
import { EmptyState } from "@/components/ui/empty-state";
import { Status } from "@/components/ui/status";

export async function generateMetadata({ params }: PageProps<"/talents/[id]">): Promise<Metadata> {
  const { id } = await params;
  const p = await getProfessionalProfile(id);
  return { title: p?.role === "professional" ? p.name : "Profil introuvable" };
}

export default async function TalentPage({ params }: PageProps<"/talents/[id]">) {
  const { id } = await params;
  if (id.length > 64) notFound();
  const [row, me] = await Promise.all([getProfessionalProfile(id), getCurrentUser()]);
  if (!row || row.role !== "professional" || !row.profile) notFound();
  const p = row.profile;
  const isSelf = me?.id === id;
  if (!p.isPublic && !isSelf) notFound();

  const [portfolio, proPlan, viewerPlan] = await Promise.all([
    getPublicPortfolio(id),
    currentPlan(db, { id, role: "professional" }),
    me ? currentPlan(db, me) : Promise.resolve(null),
  ]);
  // Access: the professional, associations (to review candidates), paying companies.
  const allowed = isSelf || me?.role === "association" || (me?.role === "company" && viewerPlan && companySeesRecommendations(viewerPlan.id));
  if (!allowed) {
    return (
      <Gate index="Profil de talent" title="Profil réservé" reason={!me ? "signup" : me.role === "company" ? "plan" : "role"}
        intro="Les profils détaillés et portfolios sont consultables par les associations (pour leurs candidatures) et par les entreprises abonnées Connect ou Impact."
        points={["Portfolio d’impact vérifié", "Compétences et disponibilité", "Recommandations approuvées"]}
        image="/images/talents.jpg" imageAlt="Groupe de jeunes professionnels réunis autour d’un ordinateur" next={`/talents/${id}`} />
    );
  }
  // REV-01: detailed recommendations are a Premium presentation feature; paying companies only.
  const premium = isPremiumPro(proPlan.id);
  const viewerAllowed = !me || me.role !== "company" || (viewerPlan && companySeesRecommendations(viewerPlan.id));
  const recos = premium && viewerAllowed ? await listApprovedRecommendations(id) : [];
  const recoCount = premium && !viewerAllowed ? (await listApprovedRecommendations(id)).length : 0;
  const hours = portfolio.reduce((s, e) => s + e.hours, 0);

  return (
    <div className="container-x py-10">
      {isSelf && !p.isPublic ? <p className="notice mb-6">Votre profil est privé : vous êtes seul·e à voir cette page.</p> : null}
      <header className="flex flex-col gap-6 border-b border-line pb-8 sm:flex-row sm:items-center">
        <Initials name={row.name} size="lg" />
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-3xl sm:text-4xl">{row.name}</h1>
            {premium ? <Status tone="red">Premium</Status> : null}
          </div>
          <p className="mt-1 text-lg text-fg-2">{p.title}</p>
          <p className="mt-2 text-sm text-fg-2">
            {[p.category && CATEGORIES[p.category as keyof typeof CATEGORIES], ...p.extraCategories.map((c) => CATEGORIES[c as keyof typeof CATEGORIES]), p.level && LEVELS[p.level as keyof typeof LEVELS], p.city, p.hoursPerWeek ? `${p.hoursPerWeek} h/sem.` : null]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        <dl className="num grid grid-cols-2 gap-px overflow-hidden rounded-[4px] border border-line bg-line text-center">
          <div className="bg-bg px-5 py-3"><dt className="eyebrow">Missions</dt><dd className="text-2xl font-semibold">{portfolio.length}</dd></div>
          <div className="bg-bg px-5 py-3"><dt className="eyebrow">Heures</dt><dd className="text-2xl font-semibold">{hours}</dd></div>
        </dl>
      </header>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_320px]">
        <div>
          {p.bio ? <p className="max-w-prose whitespace-pre-line text-fg/90">{p.bio}</p> : null}

          <section className="mt-10" aria-labelledby="pf">
            <h2 id="pf" className="text-2xl">Portfolio d’impact</h2>
            <p className="mt-1 text-sm text-fg-2">Chaque entrée est créée automatiquement lorsqu’une association valide un livrable.</p>
            {portfolio.length ? (
              <ol className="mt-5 flex flex-col gap-3">
                {portfolio.map((e) => (
                  <li key={e.id} className="panel p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-lg">{e.title}</h3>
                      <Status tone="green">Vérifiée par l’association</Status>
                    </div>
                    <p className="mt-1 text-sm text-fg-2">{e.associationName} · {dateFr(e.completedAt)} · <span className="num">{e.hours} h</span></p>
                    <p className="mt-3 text-sm italic text-fg/80">{e.attestation}</p>
                    <ul className="mt-3 flex flex-wrap gap-1.5">{e.skills.map((s) => <li key={s} className="tag">{skillLabel(s)}</li>)}</ul>
                    {e.deliverableUrl ? (
                      <a href={e.deliverableUrl} className="link mt-3 inline-flex items-center gap-1 text-sm" rel="noopener noreferrer nofollow" target="_blank">
                        Livrable publié <ExternalLink size={13} aria-hidden="true" /><span className="sr-only">(nouvel onglet)</span>
                      </a>
                    ) : null}
                  </li>
                ))}
              </ol>
            ) : (
              <div className="mt-5"><EmptyState title="Pas encore de mission validée." /></div>
            )}
          </section>

          <section className="mt-10" aria-labelledby="rec">
            <h2 id="rec" className="text-2xl">Recommandations</h2>
            {recos.length ? (
              <ul className="mt-5 flex flex-col gap-3">
                {recos.map((r) => (
                  <li key={r.id} className="border-l-2 border-primary pl-4">
                    <p className="whitespace-pre-line">{r.text}</p>
                    <p className="mt-2 text-sm text-fg-2">
                      <BadgeCheck size={14} className="mr-1 inline text-success" aria-hidden="true" />
                      {r.associationName}, à propos de « {r.title} » · {dateFr(r.decidedAt)}
                    </p>
                  </li>
                ))}
              </ul>
            ) : recoCount ? (
              <p className="notice mt-4">
                {recoCount} recommandation{recoCount > 1 ? "s" : ""} approuvée{recoCount > 1 ? "s" : ""}. Leur texte est réservé aux plans entreprise Connect et Impact.{" "}
                <Link href="/espace/abonnement" className="link">Voir les plans</Link>
              </p>
            ) : (
              <p className="mt-3 text-sm text-fg-2">
                {premium ? "Aucune recommandation publiée pour l’instant." : "Les recommandations détaillées s’affichent sur les profils Premium. L’historique factuel ci-dessus reste public."}
              </p>
            )}
          </section>
        </div>

        <aside className="flex flex-col gap-4">
          <section className="panel p-5">
            <h2 className="eyebrow">Compétences</h2>
            <ul className="mt-3 flex flex-wrap gap-1.5">{p.skills.map((s) => <li key={s} className="tag">{skillLabel(s)}</li>)}</ul>
          </section>
          {p.causes.length ? (
            <section className="panel p-5">
              <h2 className="eyebrow">Causes</h2>
              <p className="mt-2 text-sm">{p.causes.map((c) => CAUSES[c as keyof typeof CAUSES] ?? c).join(" · ")}</p>
            </section>
          ) : null}
          {p.languages ? <section className="panel p-5"><h2 className="eyebrow">Langues</h2><p className="mt-2 text-sm">{p.languages}</p></section> : null}
          {p.portfolioUrl || p.linkedinUrl ? (
            <section className="panel p-5">
              <h2 className="eyebrow">Liens</h2>
              <ul className="mt-2 grid gap-1 text-sm">
                {p.portfolioUrl ? <li><a className="link" href={p.portfolioUrl} rel="noopener noreferrer nofollow" target="_blank">Portfolio</a></li> : null}
                {p.linkedinUrl ? <li><a className="link" href={p.linkedinUrl} rel="noopener noreferrer nofollow" target="_blank">LinkedIn</a></li> : null}
              </ul>
            </section>
          ) : null}
          <p className="text-xs text-fg-2">
            {p.recruiterContactConsent ? "Accepte d’être contacté·e par des entreprises (fonction de contact prévue, non disponible dans la démo)." : "Ne souhaite pas être contacté·e par des recruteurs."}
          </p>
        </aside>
      </div>
    </div>
  );
}
