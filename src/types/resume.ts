export type ResumeTemplateId = "aurora" | "mosaic" | "executive";

export interface ResumeBasics {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  website: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface EducationItem {
  id: string;
  school: string;
  degree: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  link: string;
  description: string;
}

export interface ResumeInput {
  title: string;
  templateId: ResumeTemplateId;
  hasPremium: boolean;
  basics: ResumeBasics;
  summary: string;
  skills: string[];
  experience: ExperienceItem[];
  education: EducationItem[];
  projects: ProjectItem[];
}

export interface ResumeRecord extends ResumeInput {
  _id: string;
  createdAt?: string;
  updatedAt?: string;
}

export type AiMode = "summary" | "skills" | "experience";
