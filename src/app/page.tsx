import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Lock } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { eur } from "@/lib/format";
import { PLANS_BY_AUDIENCE } from "@/lib/plans";
import { getCurrentUser } from "@/lib/session";
import { platformCounts } from "@/server/queries";
import { PlanGrid } from "@/components/forms/plan-picker";
import { Reveal } from "@/components/ui/reveal";

function SectionHead({ index, title, children }: { index: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 border-t border-line pt-5">
      <div className="flex items-baseline gap-4">
        <span className="num text-sm text-accent">{index}</span>
        <h2 className="text-3xl sm:text-4xl">{title}</h2>
      </div>
      {children ? <p className="mt-3 max-w-2xl text-fg-2">{children}</p> : null}
    </div>
  );
}

const ACTORS = [
  {
    k: "A",
    t: "Associations",
    img: "/images/benevoles.jpg",
    alt: "Bénévoles triant des denrées dans une banque alimentaire",
    d: "Publient leurs besoins : don de compétences, ou mission rémunérée à financer. Choisissent le talent, valident le livrable.",
    href: "/inscription?role=association",
    cta: "Publier un besoin",
  },
  {
    k: "P",
    t: "Professionnels",
    img: "/images/binome.jpg",
    alt: "Deux professionnels travaillant ensemble sur un ordinateur portable",
    d: "Offrent des prestations à 0 €, candidatent aux missions ouvertes et obtiennent une attestation vérifiée par l’association.",
    href: "/inscription?role=professional",
    cta: "Offrir mes compétences",
  },
  {
    k: "F",
    t: "Entreprises et particuliers",
    img: "/images/entreprise.jpg",
    alt: "Équipe en entreprise réunie autour d’un ordinateur",
    d: "Financent une mission précise. À 100 %, les candidatures s’ouvrent : chaque euro est affecté à un résultat concret.",
    href: "/inscription?role=company",
    cta: "Financer une mission",
  },
];

const EXPLORE = [
  { href: "/missions", t: "Missions", d: "Besoins publiés par les associations, avec leur état de financement." },
  { href: "/prestations", t: "Prestations offertes", d: "Prestations définies et gratuites proposées par des professionnels." },
  { href: "/associations", t: "Associations", d: "Les structures inscrites, leurs causes et leurs réalisations." },
  { href: "/talents", t: "Talents", d: "Portfolios vérifiés, réservés aux entreprises abonnées." },
];

export default async function Home() {
  const [counts, me] = await Promise.all([platformCounts(), getCurrentUser()]);

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="container-x grid items-center gap-12 py-14 md:py-20 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div>
            <p className="eyebrow rise">Marketplace de prestations solidaires</p>
            <h1 className="display rise mt-6" style={{ "--rise-delay": "80ms" } as React.CSSProperties}>
              Le talent crée de l’impact.
              <br />
              <span className="text-fg-2">L’impact révèle </span>
              <span className="relative inline-block">
                le talent.
                <span aria-hidden="true" className="absolute -right-4 top-2 h-3 w-3 bg-primary sm:-right-6 sm:h-4 sm:w-4" />
              </span>
            </h1>
            <p className="rise mt-8 max-w-xl text-lg text-fg-2" style={{ "--rise-delay": "160ms" } as React.CSSProperties}>
              {BRAND.description}
            </p>
            <div className="rise mt-8 flex flex-wrap gap-3" style={{ "--rise-delay": "240ms" } as React.CSSProperties}>
              {me ? (
                <Link href="/espace" className="btn btn-primary">
                  Mon espace <ArrowRight size={16} aria-hidden="true" />
                </Link>
              ) : (
                <Link href="/inscription" className="btn btn-primary">
                  Créer un compte <ArrowRight size={16} aria-hidden="true" />
                </Link>
              )}
              <Link href="#fonctionnement" className="btn btn-outline">
                Comment ça marche
              </Link>
            </div>
          </div>

          {/* Deux photos : le terrain associatif et la compétence professionnelle. */}
          <div className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[4px] sm:aspect-[5/4] lg:aspect-[4/5]">
              <Image
                src="/images/benevoles.jpg"
                alt="Bénévoles d’une association en pleine distribution alimentaire"
                fill
                priority
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="kenburns object-cover"
              />
            </div>
            <div className="rise absolute -bottom-6 -left-4 hidden w-[46%] overflow-hidden rounded-[4px] border-4 border-bg sm:block" style={{ "--rise-delay": "400ms" } as React.CSSProperties}>
              <div className="relative aspect-[4/3]">
                <Image src="/images/binome.jpg" alt="Deux professionnels qui échangent devant un ordinateur" fill sizes="25vw" className="object-cover" />
              </div>
            </div>
            {/* Registre : chiffres calculés en direct depuis la base. */}
            <aside aria-labelledby="registre" className="rise relative mt-4 sm:absolute sm:-right-3 sm:top-6 sm:mt-0 sm:w-64" style={{ "--rise-delay": "520ms" } as React.CSSProperties}>
              <div className="panel">
                <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
                  <h2 id="registre" className="eyebrow">Registre en direct</h2>
                  <span className="eyebrow text-warning">Démo</span>
                </div>
                <dl className="divide-y divide-line">
                  {[
                    ["Missions ouvertes", String(counts.open)],
                    ["Collaborations validées", String(counts.completed)],
                    ["Financement simulé", eur(counts.funded)],
                  ].map(([k, v]) => (
                    <div key={k} className="flex items-baseline justify-between gap-4 px-4 py-3">
                      <dt className="text-sm text-fg-2">{k}</dt>
                      <dd className="num text-xl font-semibold">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* ── Trois acteurs ───────────────────────────────── */}
      <section id="fonctionnement" className="container-x scroll-mt-20 py-20" aria-labelledby="acteurs">
        <Reveal>
          <SectionHead index="01" title="Trois acteurs, un même registre">
            Chacun son rôle : l’association exprime un besoin, le professionnel y répond, le financeur le rend possible.
          </SectionHead>
        </Reveal>
        <h2 id="acteurs" className="sr-only">Les trois acteurs</h2>
        <ol className="grid gap-6 md:grid-cols-3">
          {ACTORS.map((a, i) => (
            <Reveal as="li" key={a.k} delay={i * 120} className="group flex flex-col overflow-hidden rounded-[4px] border border-line bg-surface">
              <div className="relative aspect-[16/10] overflow-hidden">
                <Image src={a.img} alt={a.alt} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                <span aria-hidden="true" className="num absolute left-3 top-3 grid h-9 w-9 place-items-center bg-surface text-sm text-accent">
                  {a.k}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h3 className="text-xl">{a.t}</h3>
                <p className="mt-3 flex-1 text-fg-2">{a.d}</p>
                <Link href={a.href} className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline">
                  {a.cta} <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* ── Trois types de missions ─────────────────────── */}
      <section className="border-y border-line bg-surface py-20" aria-labelledby="types">
        <div className="container-x">
          <Reveal>
            <SectionHead index="02" title="Une mission, trois états">
              Une seule page par mission, du besoin publié au résultat validé.
            </SectionHead>
          </Reveal>
          <h2 id="types" className="sr-only">Types de missions</h2>
          <div className="grid gap-8 md:grid-cols-3">
            {[
              ["Don de compétences", "Mission gratuite et courte. Les candidatures s’ouvrent dès la publication."],
              ["Mission à financer", "Mission rémunérée, publique. Candidatures verrouillées tant que le budget n’est pas réuni à 100 %."],
              ["Mission financée", "Même page, même identifiant. À 100 %, les candidatures s’ouvrent automatiquement."],
            ].map(([t, d], i) => (
              <Reveal key={t} delay={i * 120} className="border-l-2 border-line pl-5">
                <p className="num text-sm text-accent">0{i + 1}</p>
                <p className="mt-2 text-lg font-semibold">{t}</p>
                <p className="mt-2 text-fg-2">{d}</p>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-12 grid gap-px overflow-hidden rounded-[4px] border border-line bg-line sm:grid-cols-4">
            {["Publication du besoin", "Candidature ou demande", "Livrable et corrections", "Validation et portfolio vérifié"].map((s, i) => (
              <div key={s} className="bg-bg p-5">
                <p className="num text-xs text-fg-2">Étape {i + 1}</p>
                <p className="mt-1 font-medium">{s}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* ── Explorer (accès après inscription) ──────────── */}
      <section className="container-x py-20" aria-labelledby="explorer">
        <Reveal>
          <SectionHead index="03" title="Ce qui vous attend">
            Missions, prestations, associations et talents sont consultables une fois inscrit, selon votre type de compte.
          </SectionHead>
        </Reveal>
        <h2 id="explorer" className="sr-only">Rubriques</h2>
        <ul className="grid gap-px overflow-hidden rounded-[4px] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {EXPLORE.map((e, i) => (
            <Reveal as="li" key={e.href} delay={i * 80} className="relative bg-surface p-6 hover:bg-surface-2">
              <p className="flex items-center justify-between">
                <Link href={e.href} className="font-semibold after:absolute after:inset-0">
                  {e.t}
                </Link>
                {!me ? <Lock size={14} className="text-fg-2" aria-label="Accès après inscription" /> : <ArrowUpRight size={14} aria-hidden="true" />}
              </p>
              <p className="mt-2 text-sm text-fg-2">{e.d}</p>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* ── Tarifs ──────────────────────────────────────── */}
      <section className="border-t border-line bg-surface py-20" aria-labelledby="tarifs">
        <div className="container-x">
          <Reveal>
            <SectionHead index="04" title="Tarifs">
              Associations toujours gratuites, aucune commission sur les prestations offertes. Tarifs proposés pour la démonstration : aucun prélèvement réel.
            </SectionHead>
          </Reveal>
          <h2 id="tarifs" className="sr-only">Plans</h2>
          <Reveal>
            <h3 className="mb-4 text-xl">Professionnels</h3>
            <PlanGrid plans={PLANS_BY_AUDIENCE.professional} canChange={false} />
          </Reveal>
          <Reveal className="mt-12">
            <h3 className="mb-4 text-xl">Entreprises</h3>
            <PlanGrid plans={PLANS_BY_AUDIENCE.company} canChange={false} />
          </Reveal>
        </div>
      </section>

      {/* ── CTA ─────────────────────────────────────────── */}
      <section className="container-x pt-20">
        <Reveal className="relative overflow-hidden rounded-[4px] bg-[#0a0a0a]">
          <Image src="/images/talents.jpg" alt="" fill sizes="100vw" className="object-cover opacity-35" />
          <div className="relative flex flex-col items-start gap-6 p-8 sm:flex-row sm:items-center sm:justify-between sm:p-12">
            <p className="max-w-xl text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Une compétence offerte aujourd’hui, une réalisation vérifiée demain.
            </p>
            <Link href={me ? "/espace" : "/inscription"} className="btn btn-primary">
              {me ? "Mon espace" : "Rejoindre Skillora"} <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
