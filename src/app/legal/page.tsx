import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = { title: "Legal notice, terms and privacy" };

export default function LegalPage() {
  return (
    <div className="container-x max-w-3xl py-10">
      <PageHeader index="Demo" title="Legal notice, terms and privacy">
        Minimal version written for a hackathon demo. It is not a validated legal document.
      </PageHeader>
      <div className="mt-8 flex flex-col gap-8 text-fg/90">
        <section><h2 className="text-xl">Nature of the service</h2><p className="mt-2">{BRAND.name} is a prototype. The organizations, people, missions and amounts shown are fictional. No real financial transaction takes place: funding and subscriptions are simulated and flagged as such in the database.</p></section>
        <section><h2 className="text-xl">Terms of use</h2><p className="mt-2">Donated services are free. The service is neither a staff secondment scheme, nor corporate skills sponsorship, nor a general volunteering service. Non-profit verification is simulated and is not a legal check. No tax benefit is guaranteed.</p></section>
        <section><h2 className="text-xl">Personal data</h2><p className="mt-2">Data collected: display name, email, password (hashed by the authentication library, never stored in plain text), and profile information you choose to enter. Email and phone are never published. Profile visibility and consent to recruiter contact can be changed in your dashboard. No advertising cookies; only a session cookie is used.</p></section>
        <section><h2 className="text-xl">Known limitations</h2><p className="mt-2">Sending emails (verification, password recovery) is not configured in this demo. Account export and deletion are planned but not yet available as self-service.</p></section>
      </div>
    </div>
  );
}
