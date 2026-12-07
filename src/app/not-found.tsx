import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-x py-24">
      <p className="num text-accent">404</p>
      <h1 className="mt-3 text-4xl">Page not found</h1>
      <p className="mt-3 text-fg-2">This page does not exist, or you are not allowed to view it.</p>
      <div className="mt-8 flex gap-3">
        <Link href="/" className="btn btn-primary">Home</Link>
        <Link href="/missions" className="btn btn-outline">Missions</Link>
      </div>
    </div>
  );
}
