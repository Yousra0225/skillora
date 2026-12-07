"use client";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="container-x py-24">
      <p className="num text-accent">Error</p>
      <h1 className="mt-3 text-4xl">Something went wrong</h1>
      <p className="mt-3 text-fg-2">
        Loading failed. Please try again in a moment.
        {error.digest ? <span className="num block mt-2 text-sm">Reference: {error.digest}</span> : null}
      </p>
      <button type="button" onClick={reset} className="btn btn-primary mt-8">Try again</button>
    </div>
  );
}
