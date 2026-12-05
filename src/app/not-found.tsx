import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-x py-24">
      <p className="num text-accent">404</p>
      <h1 className="mt-3 text-4xl">Page introuvable</h1>
      <p className="mt-3 text-fg-2">Cette page n’existe pas, ou vous n’avez pas l’autorisation de la consulter.</p>
      <div className="mt-8 flex gap-3">
        <Link href="/" className="btn btn-primary">Accueil</Link>
        <Link href="/missions" className="btn btn-outline">Missions</Link>
      </div>
    </div>
  );
}
