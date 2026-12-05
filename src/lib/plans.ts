// Single source of truth for plans, prices, quotas and entitlements (PRD §8, SUB-01).
// Prices are configurable hypotheses, not validated market prices. No real billing.

export type ProfessionalPlan = "pro_free" | "pro_premium";
export type CompanyPlan = "company_discover" | "company_connect" | "company_impact";
export type PlanId = ProfessionalPlan | CompanyPlan | "association_free";

export type Plan = {
  id: PlanId;
  audience: "professional" | "company" | "association";
  name: string;
  monthlyCents: number;
  limits: {
    categories: number;
    skills: number;
    activeOffers: number;
    monthlyContacts: number;
  };
  /** Coordination fee on fundings, in basis points (100 = 1 %). */
  feeBps: number;
  features: { label: string; included: boolean; status?: "planned" }[];
};

export const PLANS: Record<PlanId, Plan> = {
  pro_free: {
    id: "pro_free",
    audience: "professional",
    name: "Free",
    monthlyCents: 0,
    limits: { categories: 1, skills: 10, activeOffers: 3, monthlyContacts: 0 },
    feeBps: 0,
    features: [
      { label: "1 catégorie métier, 10 compétences", included: true },
      { label: "3 prestations actives", included: true },
      { label: "Candidatures aux missions gratuites et financées", included: true },
      { label: "Portfolio factuel vérifié", included: true },
      { label: "Vue carrière des missions à financer", included: false },
      { label: "Recommandations détaillées sur le profil public", included: false },
    ],
  },
  pro_premium: {
    id: "pro_premium",
    audience: "professional",
    name: "Premium",
    monthlyCents: 499,
    limits: { categories: 3, skills: 30, activeOffers: 10, monthlyContacts: 0 },
    feeBps: 0,
    features: [
      { label: "3 catégories métier, 30 compétences", included: true },
      { label: "10 prestations actives", included: true },
      { label: "Candidatures aux missions gratuites et financées", included: true },
      { label: "Portfolio factuel vérifié", included: true },
      { label: "Vue carrière des missions à financer", included: true },
      { label: "Recommandations détaillées sur le profil public", included: true },
      { label: "Alertes email des futures missions", included: false, status: "planned" },
    ],
  },
  company_discover: {
    id: "company_discover",
    audience: "company",
    name: "Discover",
    monthlyCents: 0,
    limits: { categories: 0, skills: 0, activeOffers: 0, monthlyContacts: 0 },
    feeBps: 500,
    features: [
      { label: "Financement de missions", included: true },
      { label: "Profils publics et projets", included: true },
      { label: "Historique et reconnaissance des financements", included: true },
      { label: "Recommandations autorisées des talents", included: false },
      { label: "Contact de talents consentants", included: false },
    ],
  },
  company_connect: {
    id: "company_connect",
    audience: "company",
    name: "Connect",
    monthlyCents: 1499,
    limits: { categories: 0, skills: 0, activeOffers: 0, monthlyContacts: 20 },
    feeBps: 300,
    features: [
      { label: "Financement de missions", included: true },
      { label: "Profils publics et projets", included: true },
      { label: "Historique et reconnaissance des financements", included: true },
      { label: "Recommandations autorisées des talents", included: true },
      { label: "20 contacts de talents par mois", included: true, status: "planned" },
    ],
  },
  company_impact: {
    id: "company_impact",
    audience: "company",
    name: "Impact",
    monthlyCents: 3999,
    limits: { categories: 0, skills: 0, activeOffers: 0, monthlyContacts: 100 },
    feeBps: 100,
    features: [
      { label: "Financement de missions", included: true },
      { label: "Profils publics et projets", included: true },
      { label: "Historique et reconnaissance des financements", included: true },
      { label: "Recommandations autorisées des talents", included: true },
      { label: "100 contacts de talents par mois", included: true, status: "planned" },
      { label: "Rapports exportables", included: true, status: "planned" },
    ],
  },
  association_free: {
    id: "association_free",
    audience: "association",
    name: "Association",
    monthlyCents: 0,
    limits: { categories: 0, skills: 0, activeOffers: 0, monthlyContacts: 0 },
    feeBps: 0,
    features: [{ label: "Accès complet et gratuit", included: true }],
  },
};

export const PLANS_BY_AUDIENCE = {
  professional: [PLANS.pro_free, PLANS.pro_premium],
  company: [PLANS.company_discover, PLANS.company_connect, PLANS.company_impact],
} as const;

export function defaultPlanFor(role: "professional" | "association" | "company"): PlanId {
  return role === "professional" ? "pro_free" : role === "company" ? "company_discover" : "association_free";
}

export function isPlanForRole(plan: string, role: "professional" | "association" | "company"): plan is PlanId {
  return Object.hasOwn(PLANS, plan) && PLANS[plan as PlanId].audience === role;
}

export const isPremiumPro = (plan: PlanId) => plan === "pro_premium";
export const companySeesRecommendations = (plan: PlanId) => plan === "company_connect" || plan === "company_impact";
