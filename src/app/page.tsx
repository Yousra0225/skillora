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
    t: "Non-profits",
    img: "/images/benevoles.jpg",
    alt: "Volunteers sorting food at a food bank",
    d: "Post their needs: a skill donation, or a paid mission to fund. They choose the talent and approve the deliverable.",
    href: "/sign-up?role=association",
    cta: "Post a need",
  },
  {
    k: "P",
    t: "Professionals",
    img: "/images/binome.jpg",
    alt: "Two professionals working together on a laptop",
    d: "Offer services at €0, apply to open missions and receive a certificate verified by the non-profit.",
    href: "/sign-up?role=professional",
    cta: "Donate my skills",
  },
  {
    k: "F",
    t: "Companies and individuals",
    img: "/images/entreprise.jpg",
    alt: "A company team gathered around a computer",
    d: "Fund a specific mission. At 100%, applications open: every euro goes to a concrete outcome.",
    href: "/sign-up?role=company",
    cta: "Fund a mission",
  },
];

const EXPLORE = [
  { href: "/missions", t: "Missions", d: "Needs posted by non-profits, with their funding status." },
  { href: "/services", t: "Donated services", d: "Well-defined, free services offered by professionals." },
  { href: "/associations", t: "Non-profits", d: "Registered organizations, their causes and their completed work." },
  { href: "/talents", t: "Talents", d: "Verified portfolios, reserved for subscribed companies." },
];

export default async function Home() {
  const [counts, me] = await Promise.all([platformCounts(), getCurrentUser()]);

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="container-x grid items-center gap-12 py-14 md:py-20 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div>
            <p className="eyebrow rise">A marketplace for donated skills</p>
            <h1 className="display rise mt-6" style={{ "--rise-delay": "80ms" } as React.CSSProperties}>
              Talent creates impact.
              <br />
              <span className="text-fg-2">Impact reveals </span>
              <span className="relative inline-block">
                talent.
                <span aria-hidden="true" className="absolute -right-4 top-2 h-3 w-3 bg-primary sm:-right-6 sm:h-4 sm:w-4" />
              </span>
            </h1>
            <p className="rise mt-8 max-w-xl text-lg text-fg-2" style={{ "--rise-delay": "160ms" } as React.CSSProperties}>
              {BRAND.description}
            </p>
            <div className="rise mt-8 flex flex-wrap gap-3" style={{ "--rise-delay": "240ms" } as React.CSSProperties}>
              {me ? (
                <Link href="/dashboard" className="btn btn-primary">
                  My dashboard <ArrowRight size={16} aria-hidden="true" />
                </Link>
              ) : (
                <Link href="/sign-up" className="btn btn-primary">
                  Create an account <ArrowRight size={16} aria-hidden="true" />
                </Link>
              )}
              <Link href="#how-it-works" className="btn btn-outline">
                How it works
              </Link>
            </div>
          </div>

          {/* Two photos: non-profit fieldwork and professional skills. */}
          <div className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[4px] sm:aspect-[5/4] lg:aspect-[4/5]">
              <Image
                src="/images/benevoles.jpg"
                alt="Non-profit volunteers handing out food"
                fill
                priority
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="kenburns object-cover"
              />
            </div>
            <div className="rise absolute -bottom-6 -left-4 hidden w-[46%] overflow-hidden rounded-[4px] border-4 border-bg sm:block" style={{ "--rise-delay": "400ms" } as React.CSSProperties}>
              <div className="relative aspect-[4/3]">
                <Image src="/images/binome.jpg" alt="Two professionals talking in front of a computer" fill sizes="25vw" className="object-cover" />
              </div>
            </div>
            {/* Live register: figures computed directly from the database. */}
            <aside aria-labelledby="register" className="rise relative mt-4 sm:absolute sm:-right-3 sm:top-6 sm:mt-0 sm:w-64" style={{ "--rise-delay": "520ms" } as React.CSSProperties}>
              <div className="panel">
                <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
                  <h2 id="register" className="eyebrow">Live register</h2>
                  <span className="eyebrow text-warning">Demo</span>
                </div>
                <dl className="divide-y divide-line">
                  {[
                    ["Open missions", String(counts.open)],
                    ["Approved collaborations", String(counts.completed)],
                    ["Simulated funding", eur(counts.funded)],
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

      {/* ── Three actors ───────────────────────────────── */}
      <section id="how-it-works" className="container-x scroll-mt-20 py-20" aria-labelledby="actors">
        <Reveal>
          <SectionHead index="01" title="Three actors, one shared register">
            Each has a role: the non-profit expresses a need, the professional answers it, the funder makes it possible.
          </SectionHead>
        </Reveal>
        <h2 id="actors" className="sr-only">The three actors</h2>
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

      {/* ── Three mission types ─────────────────────── */}
      <section className="border-y border-line bg-surface py-20" aria-labelledby="types">
        <div className="container-x">
          <Reveal>
            <SectionHead index="02" title="One mission, three states">
              A single page per mission, from posted need to approved result.
            </SectionHead>
          </Reveal>
          <h2 id="types" className="sr-only">Mission types</h2>
          <div className="grid gap-8 md:grid-cols-3">
            {[
              ["Skill donation", "A free, short mission. Applications open as soon as it is published."],
              ["Mission to fund", "A public, paid mission. Applications stay locked until 100% of the budget is raised."],
              ["Funded mission", "Same page, same ID. At 100%, applications open automatically."],
            ].map(([t, d], i) => (
              <Reveal key={t} delay={i * 120} className="border-l-2 border-line pl-5">
                <p className="num text-sm text-accent">0{i + 1}</p>
                <p className="mt-2 text-lg font-semibold">{t}</p>
                <p className="mt-2 text-fg-2">{d}</p>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-12 grid gap-px overflow-hidden rounded-[4px] border border-line bg-line sm:grid-cols-4">
            {["Need posted", "Application or request", "Deliverable and revisions", "Approval and verified portfolio"].map((s, i) => (
              <div key={s} className="bg-bg p-5">
                <p className="num text-xs text-fg-2">Step {i + 1}</p>
                <p className="mt-1 font-medium">{s}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* ── Explore (access after sign-up) ──────────── */}
      <section className="container-x py-20" aria-labelledby="explore">
        <Reveal>
          <SectionHead index="03" title="What awaits you">
            Missions, services, non-profits and talents are available once you sign up, depending on your account type.
          </SectionHead>
        </Reveal>
        <h2 id="explore" className="sr-only">Sections</h2>
        <ul className="grid gap-px overflow-hidden rounded-[4px] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {EXPLORE.map((e, i) => (
            <Reveal as="li" key={e.href} delay={i * 80} className="relative bg-surface p-6 hover:bg-surface-2">
              <p className="flex items-center justify-between">
                <Link href={e.href} className="font-semibold after:absolute after:inset-0">
                  {e.t}
                </Link>
                {!me ? <Lock size={14} className="text-fg-2" aria-label="Available after sign-up" /> : <ArrowUpRight size={14} aria-hidden="true" />}
              </p>
              <p className="mt-2 text-sm text-fg-2">{e.d}</p>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* ── Pricing ──────────────────────────────────────── */}
      <section className="border-t border-line bg-surface py-20" aria-labelledby="pricing">
        <div className="container-x">
          <Reveal>
            <SectionHead index="04" title="Pricing">
              Always free for non-profits, no commission on donated services. Prices proposed for the demo: no real charge.
            </SectionHead>
          </Reveal>
          <h2 id="pricing" className="sr-only">Plans</h2>
          <Reveal>
            <h3 className="mb-4 text-xl">Professionals</h3>
            <PlanGrid plans={PLANS_BY_AUDIENCE.professional} canChange={false} />
          </Reveal>
          <Reveal className="mt-12">
            <h3 className="mb-4 text-xl">Companies</h3>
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
              A skill donated today, verified work tomorrow.
            </p>
            <Link href={me ? "/dashboard" : "/sign-up"} className="btn btn-primary">
              {me ? "My dashboard" : "Join Skillora"} <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
