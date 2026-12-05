// Controlled vocabularies (CAT-01). Stored as slugs; labels live here.

export const CATEGORIES = {
  web: "Développement web & mobile",
  design: "Design graphique & UX",
  communication: "Communication & marketing",
  writing: "Rédaction & traduction",
  data: "Data & IT",
  management: "Gestion & administration",
  finance: "Finance & comptabilité",
  training: "Formation",
} as const;

export const SKILLS: Record<CategorySlug, Record<string, string>> = {
  web: {
    frontend: "Front-end",
    backend: "Back-end",
    wordpress: "WordPress",
    mobile: "Application mobile",
    accessibility_web: "Accessibilité web",
  },
  design: {
    ux: "UX research",
    ui: "UI design",
    branding: "Identité visuelle",
    print: "Supports imprimés",
    illustration: "Illustration",
  },
  communication: {
    social_media: "Réseaux sociaux",
    newsletter: "Newsletter",
    campaign: "Campagne de collecte",
    seo: "Référencement",
    video: "Vidéo",
  },
  writing: {
    copywriting: "Rédaction web",
    translation_en: "Traduction anglais",
    translation_ar: "Traduction arabe",
    grant_writing: "Dossiers de subvention",
    proofreading: "Relecture",
  },
  data: {
    spreadsheet: "Tableurs avancés",
    dashboard: "Tableaux de bord",
    crm: "CRM",
    database: "Bases de données",
    automation: "Automatisation",
  },
  management: {
    project_management: "Gestion de projet",
    volunteer_management: "Gestion des bénévoles",
    process: "Organisation interne",
    legal_admin: "Administratif associatif",
  },
  finance: {
    bookkeeping: "Tenue comptable",
    budget: "Budget prévisionnel",
    fundraising_plan: "Plan de financement",
  },
  training: {
    digital_literacy: "Inclusion numérique",
    workshop: "Animation d'atelier",
    elearning: "E-learning",
  },
};

export const CAUSES = {
  education: "Éducation",
  health: "Santé",
  disability: "Handicap & accessibilité",
  environment: "Environnement",
  poverty: "Précarité",
  inclusion: "Inclusion",
  culture: "Culture",
  international: "Solidarité internationale",
} as const;

export const LEVELS = {
  junior: "Junior",
  intermediate: "Intermédiaire",
  senior: "Senior",
} as const;

export const LOCATION_MODES = {
  remote: "À distance",
  hybrid: "Hybride",
  onsite: "Sur place",
} as const;

export type CategorySlug = keyof typeof CATEGORIES;
export type CauseSlug = keyof typeof CAUSES;
export type LevelSlug = keyof typeof LEVELS;
export type LocationMode = keyof typeof LOCATION_MODES;

export const CATEGORY_SLUGS = Object.keys(CATEGORIES) as [CategorySlug, ...CategorySlug[]];
export const CAUSE_SLUGS = Object.keys(CAUSES) as [CauseSlug, ...CauseSlug[]];
export const LEVEL_SLUGS = Object.keys(LEVELS) as [LevelSlug, ...LevelSlug[]];
export const LOCATION_SLUGS = Object.keys(LOCATION_MODES) as [LocationMode, ...LocationMode[]];

export const ALL_SKILLS: Record<string, string> = Object.assign({}, ...Object.values(SKILLS));

export function skillLabel(slug: string): string {
  return ALL_SKILLS[slug] ?? slug;
}

export function isSkillInCategory(category: CategorySlug, skill: string): boolean {
  return Object.hasOwn(SKILLS[category], skill);
}
