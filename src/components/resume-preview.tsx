import { Globe, Mail, MapPin, Phone } from "lucide-react";
import type { ReactNode } from "react";

import { getTemplateById } from "@/lib/resume-templates";
import { cn } from "@/lib/utils";
import { type ResumeInput, type ResumeTemplateId } from "@/types/resume";

interface ResumePreviewProps {
  resume: ResumeInput;
  templateId: ResumeTemplateId;
}

function SectionTitle({ children, accent }: { children: string; accent: string }) {
  return (
    <div className="resume-section-heading" style={{ color: accent }}>
      {children}
    </div>
  );
}

function ContactLine({ value, icon }: { value: string; icon: ReactNode }) {
  if (!value) {
    return null;
  }

  return (
    <span className="resume-contact-chip">
      {icon}
      {value}
    </span>
  );
}

function ExperienceBlock({ role, company, location, startDate, endDate, description }: ResumeInput["experience"][number]) {
  if (!role && !company && !description) {
    return null;
  }

  return (
    <div className="resume-item">
      <div className="resume-item-topline">
        <div>
          <h4>{role || "Role"}</h4>
          <p>{company || "Company"}</p>
        </div>
        <div className="resume-item-meta">
          <span>{location}</span>
          <span>
            {startDate || "Start"} - {endDate || "End"}
          </span>
        </div>
      </div>
      {description ? <p className="resume-copy">{description}</p> : null}
    </div>
  );
}

function EducationBlock({ school, degree, location, startDate, endDate, description }: ResumeInput["education"][number]) {
  if (!school && !degree && !description) {
    return null;
  }

  return (
    <div className="resume-item compact">
      <div className="resume-item-topline">
        <div>
          <h4>{degree || "Degree"}</h4>
          <p>{school || "Institution"}</p>
        </div>
        <div className="resume-item-meta">
          <span>{location}</span>
          <span>
            {startDate || "Start"} - {endDate || "End"}
          </span>
        </div>
      </div>
      {description ? <p className="resume-copy">{description}</p> : null}
    </div>
  );
}

function ProjectBlock({ name, link, description }: ResumeInput["projects"][number]) {
  if (!name && !description && !link) {
    return null;
  }

  return (
    <div className="resume-item compact">
      <div className="resume-item-topline">
        <div>
          <h4>{name || "Project"}</h4>
          <p>{link}</p>
        </div>
      </div>
      {description ? <p className="resume-copy">{description}</p> : null}
    </div>
  );
}

function SkillsSection({ skills }: { skills: string[] }) {
  const visibleSkills = skills.filter(Boolean);

  if (visibleSkills.length === 0) {
    return null;
  }

  return (
    <div className="resume-chip-grid">
      {visibleSkills.map((skill) => (
        <span key={skill} className="resume-skill-pill">
          {skill}
        </span>
      ))}
    </div>
  );
}

function AuroraTemplate({ resume }: { resume: ResumeInput }) {
  const template = getTemplateById("aurora");

  return (
    <div className="resume-sheet template-aurora">
      <header className="resume-header editorial">
        <div>
          <p className="resume-kicker">Professional Resume</p>
          <h1>{resume.basics.fullName || "Your Name"}</h1>
          <h2>{resume.basics.headline || "Professional Headline"}</h2>
        </div>
        <div className="resume-contact-list">
          <ContactLine value={resume.basics.email} icon={<Mail size={13} />} />
          <ContactLine value={resume.basics.phone} icon={<Phone size={13} />} />
          <ContactLine value={resume.basics.location} icon={<MapPin size={13} />} />
          <ContactLine value={resume.basics.website} icon={<Globe size={13} />} />
        </div>
      </header>

      <section className="resume-section">
        <SectionTitle accent={template.accent}>Profile</SectionTitle>
        <p className="resume-copy lead">{resume.summary}</p>
      </section>

      <section className="resume-section">
        <SectionTitle accent={template.accent}>Experience</SectionTitle>
        {resume.experience.map((item) => (
          <ExperienceBlock key={item.id} {...item} />
        ))}
      </section>

      <section className="resume-section two-up">
        <div>
          <SectionTitle accent={template.accent}>Projects</SectionTitle>
          {resume.projects.map((item) => (
            <ProjectBlock key={item.id} {...item} />
          ))}
        </div>

        <div>
          <SectionTitle accent={template.accent}>Education</SectionTitle>
          {resume.education.map((item) => (
            <EducationBlock key={item.id} {...item} />
          ))}
          <SectionTitle accent={template.accent}>Skills</SectionTitle>
          <SkillsSection skills={resume.skills} />
        </div>
      </section>
    </div>
  );
}

function MosaicTemplate({ resume }: { resume: ResumeInput }) {
  const template = getTemplateById("mosaic");

  return (
    <div className="resume-sheet template-mosaic">
      <div className="resume-sidebar">
        <div>
          <p className="resume-kicker">Selected Template</p>
          <h1>{resume.basics.fullName || "Your Name"}</h1>
          <h2>{resume.basics.headline || "Professional Headline"}</h2>
        </div>

        <div className="resume-stack">
          <SectionTitle accent={template.accent}>Contact</SectionTitle>
          <ContactLine value={resume.basics.email} icon={<Mail size={13} />} />
          <ContactLine value={resume.basics.phone} icon={<Phone size={13} />} />
          <ContactLine value={resume.basics.location} icon={<MapPin size={13} />} />
          <ContactLine value={resume.basics.website} icon={<Globe size={13} />} />
        </div>

        <div className="resume-stack">
          <SectionTitle accent={template.accent}>Skills</SectionTitle>
          <SkillsSection skills={resume.skills} />
        </div>

        <div className="resume-stack">
          <SectionTitle accent={template.accent}>Education</SectionTitle>
          {resume.education.map((item) => (
            <EducationBlock key={item.id} {...item} />
          ))}
        </div>
      </div>

      <div className="resume-main">
        <section className="resume-section">
          <SectionTitle accent={template.accent}>Summary</SectionTitle>
          <p className="resume-copy lead">{resume.summary}</p>
        </section>

        <section className="resume-section">
          <SectionTitle accent={template.accent}>Experience</SectionTitle>
          {resume.experience.map((item) => (
            <ExperienceBlock key={item.id} {...item} />
          ))}
        </section>

        <section className="resume-section">
          <SectionTitle accent={template.accent}>Projects</SectionTitle>
          {resume.projects.map((item) => (
            <ProjectBlock key={item.id} {...item} />
          ))}
        </section>
      </div>
    </div>
  );
}

function ExecutiveTemplate({ resume }: { resume: ResumeInput }) {
  const template = getTemplateById("executive");

  return (
    <div className="resume-sheet template-executive">
      <header className="resume-header premium">
        <div>
          <p className="resume-kicker">Premium Template</p>
          <h1>{resume.basics.fullName || "Your Name"}</h1>
          <h2>{resume.basics.headline || "Professional Headline"}</h2>
        </div>
        <div className="executive-contact">
          <span>{resume.basics.email}</span>
          <span>{resume.basics.phone}</span>
          <span>{resume.basics.location}</span>
          <span>{resume.basics.website}</span>
        </div>
      </header>

      <section className="resume-section">
        <SectionTitle accent={template.accent}>Executive Summary</SectionTitle>
        <p className="resume-copy lead">{resume.summary}</p>
      </section>

      <section className="resume-section">
        <SectionTitle accent={template.accent}>Highlighted Projects</SectionTitle>
        {resume.projects.map((item) => (
          <ProjectBlock key={item.id} {...item} />
        ))}
      </section>

      <section className="resume-section">
        <SectionTitle accent={template.accent}>Career Experience</SectionTitle>
        {resume.experience.map((item) => (
          <ExperienceBlock key={item.id} {...item} />
        ))}
      </section>

      <section className="resume-section two-up">
        <div>
          <SectionTitle accent={template.accent}>Core Skills</SectionTitle>
          <SkillsSection skills={resume.skills} />
        </div>
        <div>
          <SectionTitle accent={template.accent}>Education</SectionTitle>
          {resume.education.map((item) => (
            <EducationBlock key={item.id} {...item} />
          ))}
        </div>
      </section>
    </div>
  );
}

export function ResumePreview({ resume, templateId }: ResumePreviewProps) {
  return (
    <div className={cn("resume-preview-frame", `preview-${templateId}`)}>
      {templateId === "aurora" ? <AuroraTemplate resume={resume} /> : null}
      {templateId === "mosaic" ? <MosaicTemplate resume={resume} /> : null}
      {templateId === "executive" ? <ExecutiveTemplate resume={resume} /> : null}
    </div>
  );
}
