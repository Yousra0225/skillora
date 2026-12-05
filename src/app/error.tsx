"use client";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="container-x py-24">
      <p className="num text-accent">Erreur</p>
      <h1 className="mt-3 text-4xl">Une erreur est survenue</h1>
      <p className="mt-3 text-fg-2">
        Le chargement a échoué. Réessayez dans un instant.
        {error.digest ? <span className="num block mt-2 text-sm">Référence : {error.digest}</span> : null}
      </p>
      <button type="button" onClick={reset} className="btn btn-primary mt-8">Réessayer</button>
    </div>
  );
}
