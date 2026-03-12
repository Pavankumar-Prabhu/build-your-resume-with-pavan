import { model, models, Schema } from "mongoose";

import { type ResumeTemplateId } from "@/types/resume";

const EXPERIENCE_SCHEMA = new Schema(
  {
    id: { type: String, required: true },
    role: { type: String, default: "" },
    company: { type: String, default: "" },
    location: { type: String, default: "" },
    startDate: { type: String, default: "" },
    endDate: { type: String, default: "" },
    description: { type: String, default: "" },
  },
  { _id: false },
);

const EDUCATION_SCHEMA = new Schema(
  {
    id: { type: String, required: true },
    school: { type: String, default: "" },
    degree: { type: String, default: "" },
    location: { type: String, default: "" },
    startDate: { type: String, default: "" },
    endDate: { type: String, default: "" },
    description: { type: String, default: "" },
  },
  { _id: false },
);

const PROJECT_SCHEMA = new Schema(
  {
    id: { type: String, required: true },
    name: { type: String, default: "" },
    link: { type: String, default: "" },
    description: { type: String, default: "" },
  },
  { _id: false },
);

const RESUME_SCHEMA = new Schema(
  {
    title: { type: String, required: true, trim: true },
    templateId: {
      type: String,
      enum: ["aurora", "mosaic", "executive"] satisfies ResumeTemplateId[],
      required: true,
      default: "aurora",
    },
    hasPremium: { type: Boolean, default: false },
    basics: {
      fullName: { type: String, default: "" },
      headline: { type: String, default: "" },
      email: { type: String, default: "" },
      phone: { type: String, default: "" },
      location: { type: String, default: "" },
      website: { type: String, default: "" },
    },
    summary: { type: String, default: "" },
    skills: [{ type: String }],
    experience: [EXPERIENCE_SCHEMA],
    education: [EDUCATION_SCHEMA],
    projects: [PROJECT_SCHEMA],
  },
  {
    timestamps: true,
    collection: "resume",
    versionKey: false,
  },
);

export const ResumeModel = models.Resume || model("Resume", RESUME_SCHEMA);
