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
      { label: "1 professional category, 10 skills", included: true },
      { label: "3 active services", included: true },
      { label: "Apply to pro bono and funded missions", included: true },
      { label: "Verified, factual portfolio", included: true },
      { label: "Career view of missions awaiting funding", included: false },
      { label: "Detailed recommendations on public profile", included: false },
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
      { label: "3 professional categories, 30 skills", included: true },
      { label: "10 active services", included: true },
      { label: "Apply to pro bono and funded missions", included: true },
      { label: "Verified, factual portfolio", included: true },
      { label: "Career view of missions awaiting funding", included: true },
      { label: "Detailed recommendations on public profile", included: true },
      { label: "Email alerts for new missions", included: false, status: "planned" },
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
      { label: "Mission funding", included: true },
      { label: "Public profiles and projects", included: true },
      { label: "Funding history and recognition", included: true },
      { label: "Talent recommendations (with consent)", included: false },
      { label: "Contact consenting talents", included: false },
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
      { label: "Mission funding", included: true },
      { label: "Public profiles and projects", included: true },
      { label: "Funding history and recognition", included: true },
      { label: "Talent recommendations (with consent)", included: true },
      { label: "20 talent contacts per month", included: true, status: "planned" },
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
      { label: "Mission funding", included: true },
      { label: "Public profiles and projects", included: true },
      { label: "Funding history and recognition", included: true },
      { label: "Talent recommendations (with consent)", included: true },
      { label: "100 talent contacts per month", included: true, status: "planned" },
      { label: "Exportable reports", included: true, status: "planned" },
    ],
  },
  association_free: {
    id: "association_free",
    audience: "association",
    name: "Non-profit",
    monthlyCents: 0,
    limits: { categories: 0, skills: 0, activeOffers: 0, monthlyContacts: 0 },
    feeBps: 0,
    features: [{ label: "Full access, free of charge", included: true }],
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
