import { type ResumeTemplateId } from "@/types/resume";

export interface ResumeTemplateDefinition {
  id: ResumeTemplateId;
  name: string;
  tier: "free" | "paid";
  accent: string;
  tagline: string;
  summary: string;
  sectionOrder: string[];
}

export const RESUME_TEMPLATES: ResumeTemplateDefinition[] = [
  {
    id: "aurora",
    name: "Aurora",
    tier: "free",
    accent: "#d1673c",
    tagline: "Warm editorial layout",
    summary: "Balanced one-column design with a strong profile block and compact sections.",
    sectionOrder: ["summary", "experience", "projects", "education", "skills"],
  },
  {
    id: "mosaic",
    name: "Mosaic",
    tier: "free",
    accent: "#1f5c75",
    tagline: "Split-panel professional layout",
    summary: "Two-column structure that puts skills and contact details in a sharp side rail.",
    sectionOrder: ["summary", "skills", "experience", "education", "projects"],
  },
  {
    id: "executive",
    name: "Executive",
    tier: "paid",
    accent: "#0f766e",
    tagline: "Premium high-contrast presentation",
    summary: "A more assertive premium style with reordered sections and leadership emphasis.",
    sectionOrder: ["summary", "projects", "experience", "skills", "education"],
  },
];

export function getTemplateById(templateId: ResumeTemplateId) {
  return RESUME_TEMPLATES.find((template) => template.id === templateId) ?? RESUME_TEMPLATES[0];
}
