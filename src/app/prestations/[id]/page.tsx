import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCurrentUser, getOwnOrganization } from "@/lib/session";
import { isUuid } from "@/lib/ids";
import { CATEGORIES, CAUSES, LOCATION_MODES, skillLabel } from "@/lib/taxonomy";
import { getOfferDetail, getPendingRequest } from "@/server/queries";
import { Gate } from "@/components/gate";
import { RequestForm } from "@/components/forms/request-form";
import { Initials } from "@/components/talent-card";
import { OfferStatus } from "@/components/ui/status";

export async function generateMetadata({ params }: PageProps<"/prestations/[id]">): Promise<Metadata> {
  const { id } = await params;
  const row = isUuid(id) ? await getOfferDetail(id) : null;
  return { title: row ? row.offer.title : "Prestation introuvable" };
}

export default async function OfferPage({ params }: PageProps<"/prestations/[id]">) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  if (!(await getCurrentUser())) {
    return (
      <Gate
        index="Prestation offerte"
        title="Connectez-vous pour voir cette prestation"
        intro="Le détail des prestations et la demande sont réservés aux membres. Les associations les demandent gratuitement."
        points={["Livrables, délai et créneaux disponibles", "Demande directe au professionnel", "Collaboration suivie jusqu’à la validation"]}
        image="/images/binome.jpg"
        imageAlt="Deux professionnels travaillant ensemble"
        next={`/prestations/${id}`}
      />
    );
  }
  const [row, me] = await Promise.all([getOfferDetail(id), getCurrentUser()]);
  if (!row) notFound();
  const { offer: o, profile, professionalName, reserved } = row;
  const isOwner = me?.id === o.professionalId;
  if (o.status !== "published" && !isOwner) notFound();
  const org = me?.role === "association" ? await getOwnOrganization(me.id) : null;
  const pending = org ? await getPendingRequest(o.id, org.id) : null;
  const free = Math.max(0, o.capacity - reserved);

  return (
    <div className="container-x py-8">
      <Link href="/prestations" className="inline-flex items-center gap-1 text-sm text-fg-2 hover:text-fg">
        <ArrowLeft size={14} aria-hidden="true" /> Prestations
      </Link>
      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_380px]">
        <article>
          <div className="flex flex-wrap items-center gap-2">
            <span className="eyebrow">{CATEGORIES[o.category as keyof typeof CATEGORIES] ?? o.category}</span>
            {isOwner ? <OfferStatus status={o.status} /> : null}
          </div>
          <h1 className="mt-4 text-3xl sm:text-5xl">{o.title}</h1>
          <p className="num mt-4 text-2xl font-semibold">0 € <span className="text-base font-normal text-fg-2">— prestation offerte</span></p>

          <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-[4px] border border-line bg-line sm:grid-cols-4">
            {[
              ["Charge", `${o.estimatedHours} h`],
              ["Délai", `${o.deliveryDays} jours`],
              ["Modalité", LOCATION_MODES[o.locationMode as keyof typeof LOCATION_MODES] ?? o.locationMode],
              ["Créneaux libres", `${free} / ${o.capacity}`],
            ].map(([k, v]) => (
              <div key={k} className="bg-bg p-4">
                <dt className="eyebrow">{k}</dt>
                <dd className="num mt-1">{v}</dd>
              </div>
            ))}
          </dl>

          <section className="mt-10"><h2 className="text-xl">Description</h2><p className="mt-3 whitespace-pre-line text-fg/90">{o.description}</p></section>
          <section className="mt-8"><h2 className="text-xl">Livrables</h2><p className="mt-3 whitespace-pre-line text-fg/90">{o.deliverables}</p></section>
          {o.exclusions ? <section className="mt-8"><h2 className="text-xl">Hors périmètre</h2><p className="mt-3 whitespace-pre-line text-fg/90">{o.exclusions}</p></section> : null}
          {o.prerequisites ? <section className="mt-8"><h2 className="text-xl">Prérequis</h2><p className="mt-3 whitespace-pre-line text-fg/90">{o.prerequisites}</p></section> : null}
          <section className="mt-8">
            <h2 className="text-xl">Compétences</h2>
            <ul className="mt-3 flex flex-wrap gap-2">{o.skills.map((s) => <li key={s} className="tag">{skillLabel(s)}</li>)}</ul>
            {o.causes.length ? <p className="mt-4 text-sm text-fg-2">Causes privilégiées : {o.causes.map((c) => CAUSES[c as keyof typeof CAUSES] ?? c).join(", ")}</p> : null}
          </section>
        </article>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
          <section className="panel p-5">
            <div className="flex items-center gap-3">
              <Initials name={professionalName} />
              <div>
                <p className="font-semibold"><Link href={`/talents/${o.professionalId}`} className="link">{professionalName}</Link></p>
                {profile?.title ? <p className="text-sm text-fg-2">{profile.title}</p> : null}
              </div>
            </div>
          </section>
          <section className="panel p-5" aria-labelledby="dem">
            <h2 id="dem" className="text-lg">Demander cette prestation</h2>
            <div className="mt-4">
              {isOwner ? (
                <Link href="/espace/prestations" className="btn btn-outline w-full">Gérer mes prestations</Link>
              ) : !me ? (
                <Link href={`/connexion?next=/prestations/${o.id}`} className="btn btn-primary w-full">Se connecter (association)</Link>
              ) : me.role !== "association" ? (
                <p className="text-sm text-fg-2">Seules les associations peuvent demander une prestation.</p>
              ) : org?.verification !== "verified" ? (
                <p className="text-sm text-fg-2">Votre association doit être vérifiée pour envoyer une demande.</p>
              ) : pending ? (
                <p className="text-sm" role="status">Vous avez déjà une demande en attente. <Link href="/espace/demandes" className="link">Suivre mes demandes</Link></p>
              ) : free === 0 ? (
                <p className="text-sm text-warning">Tous les créneaux sont occupés actuellement. Vous pouvez tout de même envoyer une demande ; elle sera traitée quand un créneau se libère.</p>
              ) : null}
              {me?.role === "association" && org?.verification === "verified" && !pending ? <RequestForm offerId={o.id} /> : null}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
