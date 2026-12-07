// Controlled vocabularies (CAT-01). Stored as slugs; labels live here.

export const CATEGORIES = {
  web: "Web & mobile development",
  design: "Graphic design & UX",
  communication: "Communication & marketing",
  writing: "Writing & translation",
  data: "Data & IT",
  management: "Management & administration",
  finance: "Finance & accounting",
  training: "Training",
} as const;

export const SKILLS: Record<CategorySlug, Record<string, string>> = {
  web: {
    frontend: "Front-end",
    backend: "Back-end",
    wordpress: "WordPress",
    mobile: "Mobile app",
    accessibility_web: "Web accessibility",
  },
  design: {
    ux: "UX research",
    ui: "UI design",
    branding: "Visual identity",
    print: "Print materials",
    illustration: "Illustration",
  },
  communication: {
    social_media: "Social media",
    newsletter: "Newsletter",
    campaign: "Fundraising campaign",
    seo: "SEO",
    video: "Video",
  },
  writing: {
    copywriting: "Web copywriting",
    translation_en: "English translation",
    translation_ar: "Arabic translation",
    grant_writing: "Grant applications",
    proofreading: "Proofreading",
  },
  data: {
    spreadsheet: "Advanced spreadsheets",
    dashboard: "Dashboards",
    crm: "CRM",
    database: "Databases",
    automation: "Automation",
  },
  management: {
    project_management: "Project management",
    volunteer_management: "Volunteer management",
    process: "Internal processes",
    legal_admin: "Non-profit administration",
  },
  finance: {
    bookkeeping: "Bookkeeping",
    budget: "Budget forecasting",
    fundraising_plan: "Funding plan",
  },
  training: {
    digital_literacy: "Digital inclusion",
    workshop: "Workshop facilitation",
    elearning: "E-learning",
  },
};

export const CAUSES = {
  education: "Education",
  health: "Health",
  disability: "Disability & accessibility",
  environment: "Environment",
  poverty: "Poverty",
  inclusion: "Inclusion",
  culture: "Culture",
  international: "International solidarity",
} as const;

export const LEVELS = {
  junior: "Junior",
  intermediate: "Intermediate",
  senior: "Senior",
} as const;

export const LOCATION_MODES = {
  remote: "Remote",
  hybrid: "Hybrid",
  onsite: "On site",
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
