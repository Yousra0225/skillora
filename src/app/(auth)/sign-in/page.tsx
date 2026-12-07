import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { SignInForm } from "@/components/forms/auth-forms";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  if (await getCurrentUser()) redirect("/dashboard");
  const { next } = await searchParams;
  return (
    <div className="container-x grid gap-10 py-12 md:grid-cols-[1fr_1.1fr] md:py-20">
      <div>
        <p className="eyebrow">Access</p>
        <h1 className="mt-3 text-4xl sm:text-5xl">Sign in</h1>
        <p className="mt-4 max-w-sm text-fg-2">
          No account yet? <Link href="/sign-up" className="link">Join Skillora</Link>.
        </p>
        <p className="notice mt-8 max-w-sm">
          Demo accounts: see <code className="num">docs/DEMO.md</code>. They are fictional.
        </p>
      </div>
      <div className="panel p-6 sm:p-8">
        <SignInForm next={typeof next === "string" ? next : undefined} />
      </div>
    </div>
  );
}
