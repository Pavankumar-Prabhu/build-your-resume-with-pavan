import { type EducationItem, type ExperienceItem, type ProjectItem, type ResumeInput } from "@/types/resume";

function createId() {
  return globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2, 11);
}

export function createExperienceItem(partial?: Partial<ExperienceItem>): ExperienceItem {
  return {
    id: createId(),
    role: "",
    company: "",
    location: "",
    startDate: "",
    endDate: "",
    description: "",
    ...partial,
  };
}

export function createEducationItem(partial?: Partial<EducationItem>): EducationItem {
  return {
    id: createId(),
    school: "",
    degree: "",
    location: "",
    startDate: "",
    endDate: "",
    description: "",
    ...partial,
  };
}

export function createProjectItem(partial?: Partial<ProjectItem>): ProjectItem {
  return {
    id: createId(),
    name: "",
    link: "",
    description: "",
    ...partial,
  };
}

export function createStarterResume(): ResumeInput {
  return {
    title: "Growth Resume",
    templateId: "aurora",
    hasPremium: false,
    basics: {
      fullName: "Your Name",
      headline: "Product Designer and Frontend Collaborator",
      email: "you@example.com",
      phone: "+91 90000 00000",
      location: "Bengaluru, India",
      website: "linkedin.com/in/your-profile",
    },
    summary:
      "Detail-oriented builder with a track record of shipping user-focused experiences, improving team workflows, and translating ideas into polished products.",
    skills: ["Next.js", "React", "TypeScript", "UI Design", "Figma", "Problem Solving"],
    experience: [
      createExperienceItem({
        role: "Frontend Developer",
        company: "Studio North",
        location: "Remote",
        startDate: "2024",
        endDate: "Present",
        description:
          "Built responsive product flows, partnered with designers on component systems, and reduced release defects by improving QA handoffs.",
      }),
    ],
    education: [
      createEducationItem({
        school: "Your University",
        degree: "Bachelor of Technology",
        location: "India",
        startDate: "2020",
        endDate: "2024",
        description: "Focused on software engineering, interaction design, and collaborative product development.",
      }),
    ],
    projects: [
      createProjectItem({
        name: "Resume Builder Tool",
        link: "github.com/your-handle/resume-builder",
        description:
          "Created a resume builder with template previews, AI-powered drafting help, PDF export, and cloud persistence.",
      }),
    ],
  };
}
