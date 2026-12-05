import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { eur } from "@/lib/format";
import { PLANS_BY_AUDIENCE } from "@/lib/plans";
import { CAUSES } from "@/lib/taxonomy";
import {
  listAssociations,
  listMissionsSeekingFunds,
  listPublicMissions,
  listPublicOffers,
  listTalents,
  platformCounts,
} from "@/server/queries";
import { MissionCard } from "@/components/mission-card";
import { OfferCard } from "@/components/offer-card";
import { TalentCard } from "@/components/talent-card";
import { EmptyState } from "@/components/ui/empty-state";

function SectionHead({ index, title, href, cta }: { index: string; title: string; href?: string; cta?: string }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-t border-line pt-5">
      <div className="flex items-baseline gap-4">
        <span className="num text-sm text-accent">{index}</span>
        <h2 className="text-2xl sm:text-3xl">{title}</h2>
      </div>
      {href ? (
        <Link href={href} className="inline-flex items-center gap-1 text-sm text-fg-2 hover:text-fg">
          {cta} <ArrowRight size={14} aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  );
}

export default async function Home() {
  const [counts, recent, toFund, offers, talents, associations] = await Promise.all([
    platformCounts(),
    listPublicMissions({ page: 1, kind: undefined }),
    listMissionsSeekingFunds(3),
    listPublicOffers({ page: 1 }),
    listTalents(),
    listAssociations(6),
  ]);

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="border-b border-line">
        <div className="container-x grid gap-10 py-14 md:py-24 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
          <div>
            <p className="eyebrow">Marketplace de prestations solidaires</p>
            <h1 className="display mt-6">
              Le talent crée de l’impact.
              <br />
              <span className="text-fg-2">L’impact révèle </span>
              <span className="relative inline-block">
                le talent
                <span aria-hidden="true" className="absolute -right-4 top-2 h-3 w-3 bg-primary sm:-right-6 sm:h-4 sm:w-4" />
              </span>
              .
            </h1>
            <p className="mt-8 max-w-xl text-lg text-fg-2">{BRAND.description}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/missions" className="btn btn-primary">
                Explorer les missions <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link href="/inscription?role=association" className="btn btn-outline">
                Publier un besoin
              </Link>
            </div>
          </div>

          {/* Registre : chiffres calculés en direct depuis la base. */}
          <aside aria-labelledby="registre" className="self-end">
            <div className="panel">
              <div className="flex items-center justify-between border-b border-line px-5 py-3">
                <h2 id="registre" className="eyebrow">Registre en direct</h2>
                <span className="eyebrow text-warning">Données de démo</span>
              </div>
              <dl className="grid grid-cols-1 divide-y divide-line">
                {[
                  ["Missions ouvertes", String(counts.open)],
                  ["Collaborations validées", String(counts.completed)],
                  ["Financement simulé confirmé", eur(counts.funded)],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-baseline justify-between gap-4 px-5 py-4">
                    <dt className="text-sm text-fg-2">{k}</dt>
                    <dd className="num text-2xl font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>
        </div>
      </section>

      {/* ── Trois acteurs ───────────────────────────────── */}
      <section id="fonctionnement" className="container-x py-16" aria-labelledby="acteurs">
        <h2 id="acteurs" className="sr-only">Les trois acteurs</h2>
        <ol className="grid gap-px overflow-hidden rounded-[4px] border border-line bg-line md:grid-cols-3">
          {[
            {
              k: "A",
              t: "Associations",
              d: "Publient leurs besoins : don de compétences, ou mission rémunérée à financer. Choisissent le talent, valident le livrable.",
              href: "/inscription?role=association",
              cta: "Publier un besoin",
            },
            {
              k: "P",
              t: "Professionnels",
              d: "Offrent des prestations à 0 €, candidatent aux missions ouvertes et obtiennent une attestation vérifiée par l’association.",
              href: "/inscription?role=professional",
              cta: "Offrir mes compétences",
            },
            {
              k: "F",
              t: "Entreprises et particuliers",
              d: "Financent une mission précise. À 100 %, les candidatures s’ouvrent : chaque euro est affecté à un résultat concret.",
              href: "/missions?type=to_fund",
              cta: "Financer une mission",
            },
          ].map((a) => (
            <li key={a.k} className="flex flex-col bg-bg p-6 sm:p-8">
              <span aria-hidden="true" className="num grid h-9 w-9 place-items-center border border-line text-sm text-accent">
                {a.k}
              </span>
              <h3 className="mt-6 text-xl">{a.t}</h3>
              <p className="mt-3 flex-1 text-fg-2">{a.d}</p>
              <Link href={a.href} className="mt-6 inline-flex items-center gap-1 text-sm font-medium hover:text-accent-soft">
                {a.cta} <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ol>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            ["01", "Don de compétences", "Mission gratuite et courte. Candidatures ouvertes dès la publication."],
            ["02", "Mission à financer", "Mission rémunérée publique. Candidatures verrouillées tant que le budget n’est pas réuni à 100 %."],
            ["03", "Mission financée", "Même page, même identifiant. Les candidatures s’ouvrent automatiquement."],
          ].map(([n, t, d]) => (
            <div key={n} className="border-l border-line pl-4">
              <p className="num text-sm text-accent">{n}</p>
              <p className="mt-2 font-semibold">{t}</p>
              <p className="mt-1 text-sm text-fg-2">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Missions récentes ───────────────────────────── */}
      <section className="container-x py-10" aria-labelledby="recentes">
        <div id="recentes">
          <SectionHead index="01" title="Missions récentes" href="/missions" cta="Tout le catalogue" />
        </div>
        {recent.rows.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recent.rows.slice(0, 6).map((m) => (
              <MissionCard key={m.id} m={m} />
            ))}
          </div>
        ) : (
          <EmptyState title="Aucune mission publiée pour le moment." action={{ href: "/inscription?role=association", label: "Publier la première" }} />
        )}
      </section>

      {/* ── À financer ──────────────────────────────────── */}
      <section className="container-x py-10" aria-labelledby="a-financer">
        <div id="a-financer">
          <SectionHead index="02" title="Missions à financer" href="/missions?type=to_fund" cta="Toutes les collectes" />
        </div>
        {toFund.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {toFund.map((m) => (
              <MissionCard key={m.id} m={m} />
            ))}
          </div>
        ) : (
          <EmptyState title="Aucune collecte en cours." />
        )}
      </section>

      {/* ── Prestations ─────────────────────────────────── */}
      <section className="container-x py-10" aria-labelledby="prestations">
        <div id="prestations">
          <SectionHead index="03" title="Prestations offertes" href="/prestations" cta="Catalogue des prestations" />
        </div>
        {offers.rows.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {offers.rows.slice(0, 3).map((o) => (
              <OfferCard key={o.id} o={o} />
            ))}
          </div>
        ) : (
          <EmptyState title="Aucune prestation publiée pour le moment." />
        )}
      </section>

      {/* ── Talents & associations ──────────────────────── */}
      <section className="container-x py-10" aria-labelledby="talents">
        <div id="talents">
          <SectionHead index="04" title="Talents" href="/talents" cta="Annuaire" />
        </div>
        {talents.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {talents.slice(0, 4).map((t) => (
              <TalentCard key={t.id} t={t} />
            ))}
          </div>
        ) : (
          <EmptyState title="Aucun profil public pour le moment." />
        )}
      </section>

      <section className="container-x py-10" aria-labelledby="assos">
        <div id="assos">
          <SectionHead index="05" title="Associations" href="/associations" cta="Toutes les associations" />
        </div>
        {associations.length ? (
          <ul className="grid gap-px overflow-hidden rounded-[4px] border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {associations.map((a) => (
              <li key={a.id} className="relative bg-bg p-5 hover:bg-surface">
                <Link href={`/organisations/${a.id}`} className="font-semibold after:absolute after:inset-0">
                  {a.name}
                </Link>
                <p className="mt-1 text-sm text-fg-2">
                  {a.causes.map((c) => CAUSES[c as keyof typeof CAUSES] ?? c).join(" · ")}
                  {a.city ? ` — ${a.city}` : ""}
                </p>
                <p className="num mt-3 text-sm">
                  {a.openMissions} <span className="text-fg-2">mission{a.openMissions > 1 ? "s" : ""} ouverte{a.openMissions > 1 ? "s" : ""}</span>
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="Aucune association inscrite pour le moment." />
        )}
      </section>

      {/* ── Modèle économique ───────────────────────────── */}
      <section className="container-x py-10" aria-labelledby="modele">
        <div id="modele">
          <SectionHead index="06" title="Modèle économique" href="/tarifs" cta="Comparer les plans" />
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="panel p-6">
            <p className="eyebrow">Associations</p>
            <p className="num mt-3 text-3xl font-semibold">0 €</p>
            <p className="mt-2 text-sm text-fg-2">Toujours gratuit. Aucune commission sur les prestations offertes.</p>
          </div>
          <div className="panel p-6">
            <p className="eyebrow">Professionnels</p>
            <p className="num mt-3 text-3xl font-semibold">
              {PLANS_BY_AUDIENCE.professional.map((p) => eur(p.monthlyCents)).join(" / ")}
              <span className="text-base text-fg-2"> mois</span>
            </p>
            <p className="mt-2 text-sm text-fg-2">Free ou Premium : plus de catégories, de prestations et une vue carrière.</p>
          </div>
          <div className="panel p-6">
            <p className="eyebrow">Entreprises</p>
            <p className="num mt-3 text-3xl font-semibold">
              {PLANS_BY_AUDIENCE.company.map((p) => eur(p.monthlyCents)).join(" / ")}
              <span className="text-base text-fg-2"> mois</span>
            </p>
            <p className="mt-2 text-sm text-fg-2">Discover, Connect, Impact. Frais de coordination dégressifs sur les financements.</p>
          </div>
        </div>
      </section>

      {/* ── CTA ─────────────────────────────────────────── */}
      <section className="container-x pt-10">
        <div className="flex flex-col items-start gap-6 rounded-[4px] border border-line border-l-[6px] border-l-primary bg-surface p-8 sm:flex-row sm:items-center sm:justify-between sm:p-10">
          <p className="max-w-xl text-2xl font-semibold tracking-tight sm:text-3xl">
            Une compétence offerte aujourd’hui, une réalisation vérifiée demain.
          </p>
          <Link href="/inscription" className="btn btn-primary">
            Créer un compte <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
