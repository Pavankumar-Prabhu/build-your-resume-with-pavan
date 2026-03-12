import { z } from "zod";

import { type ResumeInput } from "@/types/resume";

const textField = z.string().trim().max(500).default("");
const textAreaField = z.string().trim().max(4000).default("");

const experienceSchema = z.object({
  id: z.string().min(1),
  role: textField,
  company: textField,
  location: textField,
  startDate: textField,
  endDate: textField,
  description: textAreaField,
});

const educationSchema = z.object({
  id: z.string().min(1),
  school: textField,
  degree: textField,
  location: textField,
  startDate: textField,
  endDate: textField,
  description: textAreaField,
});

const projectSchema = z.object({
  id: z.string().min(1),
  name: textField,
  link: textField,
  description: textAreaField,
});

export const resumeInputSchema = z.object({
  title: z.string().trim().min(1).max(120),
  templateId: z.enum(["aurora", "mosaic", "executive"]),
  hasPremium: z.boolean(),
  basics: z.object({
    fullName: textField,
    headline: textField,
    email: textField,
    phone: textField,
    location: textField,
    website: textField,
  }),
  summary: textAreaField,
  skills: z.array(z.string().trim().min(1).max(60)).max(30),
  experience: z.array(experienceSchema).max(8),
  education: z.array(educationSchema).max(6),
  projects: z.array(projectSchema).max(6),
});

export const aiRequestSchema = z.object({
  mode: z.enum(["summary", "skills", "experience"]),
  resume: resumeInputSchema,
  itemId: z.string().optional(),
});

export function sanitizeResumeInput(input: unknown): ResumeInput {
  const parsed = resumeInputSchema.parse(input);

  return {
    ...parsed,
    skills: parsed.skills.map((skill) => skill.trim()).filter(Boolean),
    experience: parsed.experience.map((item) => ({
      ...item,
      description: item.description.trim(),
    })),
    education: parsed.education.map((item) => ({
      ...item,
      description: item.description.trim(),
    })),
    projects: parsed.projects.map((item) => ({
      ...item,
      description: item.description.trim(),
    })),
  };
}

export function serializeResume(doc: Record<string, unknown>) {
  return {
    ...doc,
    _id: String(doc._id),
    createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : String(doc.createdAt ?? ""),
    updatedAt: doc.updatedAt instanceof Date ? doc.updatedAt.toISOString() : String(doc.updatedAt ?? ""),
  };
}
