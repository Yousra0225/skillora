import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { SignUpForm } from "@/components/forms/auth-forms";

export const metadata: Metadata = { title: "Sign up" };

export default async function SignUpPage({ searchParams }: PageProps<"/sign-up">) {
  if (await getCurrentUser()) redirect("/dashboard");
  const { role } = await searchParams;
  return (
    <div className="container-x grid gap-10 py-12 md:grid-cols-[1fr_1.4fr] md:py-20">
      <div>
        <p className="eyebrow">Sign up</p>
        <h1 className="mt-3 text-4xl sm:text-5xl">Join Skillora</h1>
        <p className="mt-4 max-w-sm text-fg-2">
          The account type is chosen once and for all. Already registered?{" "}
          <Link href="/sign-in" className="link">Sign in</Link>.
        </p>
        <ul className="mt-8 grid max-w-sm gap-3 text-sm text-fg-2">
          <li className="border-l-2 border-line pl-3">Non-profits use it for free.</li>
          <li className="border-l-2 border-line pl-3">Donated services are always €0.</li>
          <li className="border-l-2 border-line pl-3">
            Organization verification is <strong className="text-fg">simulated</strong> in the demo.
          </li>
        </ul>
      </div>
      <div className="panel p-6 sm:p-8">
        <SignUpForm defaultRole={typeof role === "string" ? role : undefined} />
      </div>
    </div>
  );
}
