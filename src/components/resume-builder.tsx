"use client";

import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import {
  Crown,
  Download,
  FilePlus2,
  LoaderCircle,
  Lock,
  Plus,
  Save,
  Sparkles,
  WandSparkles,
} from "lucide-react";
import {
  startTransition,
  useDeferredValue,
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";

import { createEducationItem, createExperienceItem, createProjectItem } from "@/lib/default-resume";
import { RESUME_TEMPLATES, getTemplateById } from "@/lib/resume-templates";
import { cloneResume, cn } from "@/lib/utils";
import {
  type AiMode,
  type EducationItem,
  type ExperienceItem,
  type ProjectItem,
  type ResumeInput,
  type ResumeRecord,
  type ResumeTemplateId,
} from "@/types/resume";

import { ResumePreview } from "./resume-preview";

type NoticeTone = "info" | "success" | "error";

interface NoticeState {
  message: string;
  tone: NoticeTone;
}

const DEFAULT_NOTICE: NoticeState = {
  message: "Create a resume to start editing, preview templates, and export a PDF.",
  tone: "info",
};

function toPayload(resume: ResumeRecord): ResumeInput {
  return {
    title: resume.title,
    templateId: resume.templateId,
    hasPremium: resume.hasPremium,
    basics: resume.basics,
    summary: resume.summary,
    skills: resume.skills,
    experience: resume.experience,
    education: resume.education,
    projects: resume.projects,
  };
}

function parseSkills(text: string) {
  return text
    .split(/,|\n/)
    .map((skill) => skill.trim())
    .filter(Boolean);
}

function Button({
  children,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={cn("button", className)} {...props}>
      {children}
    </button>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

function Section({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="panel section-card">
      <div className="section-head">
        <div>
          <h3>{title}</h3>
          <p>{subtitle}</p>
        </div>
        {actions ? <div className="section-actions">{actions}</div> : null}
      </div>
      {children}
    </section>
  );
}

export function ResumeBuilder() {
  const previewTargetRef = useRef<HTMLDivElement>(null);
  const [resumes, setResumes] = useState<ResumeRecord[]>([]);
  const [draft, setDraft] = useState<ResumeRecord | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [previewTemplateId, setPreviewTemplateId] = useState<ResumeTemplateId>("aurora");
  const [notice, setNotice] = useState<NoticeState>(DEFAULT_NOTICE);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [aiBusyKey, setAiBusyKey] = useState<string | null>(null);
  const deferredDraft = useDeferredValue(draft);

  useEffect(() => {
    void loadResumes();
  }, []);

  async function loadResumes() {
    setIsLoading(true);

    try {
      const response = await fetch("/api/resumes", { cache: "no-store" });
      const payload = (await response.json()) as { error?: string; resumes?: ResumeRecord[] };

      if (!response.ok || !payload.resumes) {
        setNotice({
          message: payload.error || "Unable to load resumes.",
          tone: "error",
        });
        return;
      }

      const resumesFromApi = payload.resumes;

      startTransition(() => {
        setResumes(resumesFromApi);

        if (resumesFromApi.length > 0) {
          const current = cloneResume(resumesFromApi[0]);
          setDraft(current);
          setSelectedId(current._id);
          setPreviewTemplateId(current.templateId);
          setNotice({
            message: "Loaded saved resumes from MongoDB.",
            tone: "success",
          });
        }
      });
    } catch (error) {
      console.error(error);
      setNotice({
        message: "Unable to load resumes. Check MongoDB connectivity and reload.",
        tone: "error",
      });
    } finally {
      setIsLoading(false);
    }
  }

  function updateDraft(next: ResumeRecord) {
    setDraft(next);
    setIsDirty(true);
  }

  function selectResume(resume: ResumeRecord) {
    if (isDirty) {
      const shouldContinue = window.confirm("You have unsaved changes. Switch resumes anyway?");

      if (!shouldContinue) {
        return;
      }
    }

    const nextResume = cloneResume(resume);
    setDraft(nextResume);
    setSelectedId(nextResume._id);
    setPreviewTemplateId(nextResume.templateId);
    setIsDirty(false);
    setNotice({
      message: `Editing "${nextResume.title}".`,
      tone: "info",
    });
  }

  async function createResume() {
    setIsCreating(true);

    try {
      const response = await fetch("/api/resumes", { method: "POST" });
      const payload = (await response.json()) as { error?: string; resume?: ResumeRecord };

      if (!response.ok || !payload.resume) {
        setNotice({
          message: payload.error || "Resume creation failed.",
          tone: "error",
        });
        return;
      }

      const nextResume = payload.resume;

      setResumes((current) => [nextResume, ...current]);
      setDraft(cloneResume(nextResume));
      setSelectedId(nextResume._id);
      setPreviewTemplateId(nextResume.templateId);
      setIsDirty(false);
      setNotice({
        message: "New resume created. Start editing and save when ready.",
        tone: "success",
      });
    } catch (error) {
      console.error(error);
      setNotice({
        message: "Resume creation failed.",
        tone: "error",
      });
    } finally {
      setIsCreating(false);
    }
  }

  async function saveResume() {
    if (!draft) {
      return;
    }

    setIsSaving(true);

    try {
      const response = await fetch(`/api/resumes/${draft._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(toPayload(draft)),
      });
      const payload = (await response.json()) as { error?: string; resume?: ResumeRecord };

      if (!response.ok || !payload.resume) {
        setNotice({
          message: payload.error || "Save failed.",
          tone: "error",
        });
        return;
      }

      const saved = payload.resume;

      setResumes((current) => current.map((item) => (item._id === saved._id ? saved : item)));
      setDraft(cloneResume(saved));
      setPreviewTemplateId(saved.templateId);
      setIsDirty(false);
      setNotice({
        message: `Saved "${saved.title}" successfully.`,
        tone: "success",
      });
    } catch (error) {
      console.error(error);
      setNotice({
        message: "Save failed. Check database connectivity and retry.",
        tone: "error",
      });
    } finally {
      setIsSaving(false);
    }
  }

  async function downloadPdf() {
    if (!previewTargetRef.current || !draft) {
      return;
    }

    setIsDownloading(true);

    try {
      const canvas = await html2canvas(previewTargetRef.current, {
        scale: 2,
        backgroundColor: "#f3efe5",
        useCORS: true,
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "pt", "a4");
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imageWidth = pageWidth;
      const imageHeight = (canvas.height * imageWidth) / canvas.width;
      let remainingHeight = imageHeight;
      let position = 0;

      pdf.addImage(imgData, "PNG", 0, position, imageWidth, imageHeight, undefined, "FAST");
      remainingHeight -= pageHeight;

      while (remainingHeight > 0) {
        position -= pageHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, position, imageWidth, imageHeight, undefined, "FAST");
        remainingHeight -= pageHeight;
      }

      pdf.save(`${draft.title.toLowerCase().replace(/\s+/g, "-") || "resume"}.pdf`);
      setNotice({
        message: "PDF downloaded successfully.",
        tone: "success",
      });
    } catch (error) {
      console.error(error);
      setNotice({
        message: "PDF download failed.",
        tone: "error",
      });
    } finally {
      setIsDownloading(false);
    }
  }

  function updateBasics<K extends keyof ResumeRecord["basics"]>(key: K, value: ResumeRecord["basics"][K]) {
    if (!draft) {
      return;
    }

    updateDraft({
      ...draft,
      basics: {
        ...draft.basics,
        [key]: value,
      },
    });
  }

  function updateExperience(itemId: string, key: keyof ExperienceItem, value: string) {
    if (!draft) {
      return;
    }

    updateDraft({
      ...draft,
      experience: draft.experience.map((item) => (item.id === itemId ? { ...item, [key]: value } : item)),
    });
  }

  function updateEducation(itemId: string, key: keyof EducationItem, value: string) {
    if (!draft) {
      return;
    }

    updateDraft({
      ...draft,
      education: draft.education.map((item) => (item.id === itemId ? { ...item, [key]: value } : item)),
    });
  }

  function updateProject(itemId: string, key: keyof ProjectItem, value: string) {
    if (!draft) {
      return;
    }

    updateDraft({
      ...draft,
      projects: draft.projects.map((item) => (item.id === itemId ? { ...item, [key]: value } : item)),
    });
  }

  function addExperience() {
    if (!draft) {
      return;
    }

    updateDraft({
      ...draft,
      experience: [...draft.experience, createExperienceItem()],
    });
  }

  function addEducation() {
    if (!draft) {
      return;
    }

    updateDraft({
      ...draft,
      education: [...draft.education, createEducationItem()],
    });
  }

  function addProject() {
    if (!draft) {
      return;
    }

    updateDraft({
      ...draft,
      projects: [...draft.projects, createProjectItem()],
    });
  }

  function removeExperience(itemId: string) {
    if (!draft) {
      return;
    }

    updateDraft({
      ...draft,
      experience: draft.experience.filter((item) => item.id !== itemId),
    });
  }

  function removeEducation(itemId: string) {
    if (!draft) {
      return;
    }

    updateDraft({
      ...draft,
      education: draft.education.filter((item) => item.id !== itemId),
    });
  }

  function removeProject(itemId: string) {
    if (!draft) {
      return;
    }

    updateDraft({
      ...draft,
      projects: draft.projects.filter((item) => item.id !== itemId),
    });
  }

  function previewTemplate(templateId: ResumeTemplateId) {
    setPreviewTemplateId(templateId);
  }

  function applyTemplate(templateId: ResumeTemplateId) {
    if (!draft) {
      return;
    }

    const template = getTemplateById(templateId);

    if (template.tier === "paid" && !draft.hasPremium) {
      setPreviewTemplateId(templateId);
      setNotice({
        message: "That template is locked. Use Upgrade to unlock premium access.",
        tone: "info",
      });
      return;
    }

    updateDraft({
      ...draft,
      templateId,
    });
    setPreviewTemplateId(templateId);
    setNotice({
      message: `${template.name} is now the active template for this resume.`,
      tone: "success",
    });
  }

  function upgradeTemplateAccess() {
    if (!draft) {
      return;
    }

    updateDraft({
      ...draft,
      hasPremium: true,
      templateId: previewTemplateId === "executive" ? "executive" : draft.templateId,
    });
    setNotice({
      message: "Premium unlocked for this resume. Save to persist the upgrade state.",
      tone: "success",
    });
  }

  async function runAi(mode: AiMode, itemId?: string) {
    if (!draft) {
      return;
    }

    setAiBusyKey(itemId ? `${mode}:${itemId}` : mode);

    try {
      const response = await fetch("/api/ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          mode,
          itemId,
          resume: toPayload(draft),
        }),
      });
      const payload = (await response.json()) as { error?: string; content?: string | string[] };

      if (!response.ok || payload.content === undefined) {
        setNotice({
          message: payload.error || "AI assistance failed.",
          tone: "error",
        });
        return;
      }

      if (mode === "summary" && typeof payload.content === "string") {
        updateDraft({
          ...draft,
          summary: payload.content,
        });
      }

      if (mode === "skills" && Array.isArray(payload.content)) {
        updateDraft({
          ...draft,
          skills: Array.from(new Set(payload.content)),
        });
      }

      if (mode === "experience" && typeof payload.content === "string" && itemId) {
        const improvedDescription = payload.content;

        updateDraft({
          ...draft,
          experience: draft.experience.map((item) =>
            item.id === itemId ? { ...item, description: improvedDescription } : item,
          ),
        });
      }

      setNotice({
        message: "AI suggestion applied. Review it and save when satisfied.",
        tone: "success",
      });
    } catch (error) {
      console.error(error);
      setNotice({
        message: "AI assistance failed.",
        tone: "error",
      });
    } finally {
      setAiBusyKey(null);
    }
  }

  const activePreviewTemplate = getTemplateById(previewTemplateId);
  const isPreviewLocked = activePreviewTemplate.tier === "paid" && !draft?.hasPremium;

  return (
    <main className="app-shell">
      <header className="hero-shell">
        <div className="hero-copy">
          <p className="eyebrow">Resume Builder Assignment</p>
          <h1>Build, polish, preview, and export resumes from one Mongo-backed dashboard.</h1>
          <p className="hero-text">
            This app supports multiple templates, a simulated premium upgrade, AI writing help,
            and PDF export without leaving the browser.
          </p>
        </div>

        <div className="hero-actions">
          <Button className="primary" onClick={createResume} disabled={isCreating}>
            {isCreating ? <LoaderCircle className="spin" size={16} /> : <FilePlus2 size={16} />}
            Create Resume
          </Button>
          <Button onClick={saveResume} disabled={!draft || isSaving}>
            {isSaving ? <LoaderCircle className="spin" size={16} /> : <Save size={16} />}
            Save Changes
          </Button>
          <Button onClick={downloadPdf} disabled={!draft || isDownloading}>
            {isDownloading ? <LoaderCircle className="spin" size={16} /> : <Download size={16} />}
            Download PDF
          </Button>
        </div>
      </header>

      <div className={cn("notice-banner", notice.tone)}>{notice.message}</div>

      <section className="workspace-grid">
        <aside className="workspace-side">
          <div className="panel side-card">
            <div className="side-title">
              <h2>Your Resumes</h2>
              <span>{resumes.length} saved</span>
            </div>

            {isLoading ? (
              <div className="empty-state small">
                <LoaderCircle className="spin" size={18} />
                <span>Loading MongoDB data...</span>
              </div>
            ) : resumes.length > 0 ? (
              <div className="resume-list">
                {resumes.map((resume) => (
                  <button
                    key={resume._id}
                    className={cn("resume-list-item", selectedId === resume._id && "active")}
                    onClick={() => selectResume(resume)}
                    type="button"
                  >
                    <div>
                      <strong>{resume.title}</strong>
                      <span>{getTemplateById(resume.templateId).name}</span>
                    </div>
                    {resume.hasPremium ? <Crown size={15} /> : null}
                  </button>
                ))}
              </div>
            ) : (
              <div className="empty-state small">
                <span>No resumes yet. Create the first one to initialize the collection.</span>
              </div>
            )}
          </div>

          <div className="panel side-card">
            <div className="side-title">
              <h2>Templates</h2>
              <span>2 free + 1 paid</span>
            </div>

            <div className="template-list">
              {RESUME_TEMPLATES.map((template) => {
                const locked = template.tier === "paid" && !draft?.hasPremium;
                const active = draft?.templateId === template.id;
                const previewing = previewTemplateId === template.id;

                return (
                  <div key={template.id} className={cn("template-card", previewing && "previewing")}>
                    <div className="template-swatch" style={{ background: template.accent }} />
                    <div className="template-copy">
                      <div className="template-headline">
                        <strong>{template.name}</strong>
                        <span className={cn("tier-badge", template.tier)}>
                          {template.tier === "paid" ? "Paid" : "Free"}
                        </span>
                      </div>
                      <p>{template.tagline}</p>
                      <small>{template.summary}</small>
                    </div>
                    <div className="template-actions">
                      <Button onClick={() => previewTemplate(template.id)} type="button">
                        Preview
                      </Button>
                      {locked ? (
                        <Button className="primary" onClick={upgradeTemplateAccess} type="button">
                          <Lock size={15} />
                          Upgrade
                        </Button>
                      ) : (
                        <Button
                          className={cn(active ? "active-button" : "primary")}
                          onClick={() => applyTemplate(template.id)}
                          type="button"
                        >
                          {active ? "Applied" : "Use Template"}
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>

        <section className="workspace-editor">
          {!draft ? (
            <div className="panel empty-state">
              <h2>No resume selected</h2>
              <p>Create a resume to start editing fields and previewing templates.</p>
            </div>
          ) : (
            <>
              <Section
                title="Resume Details"
                subtitle="Keep the form simple and editable."
                actions={
                  <Button className="ghost-button" onClick={() => runAi("summary")} type="button">
                    {aiBusyKey === "summary" ? <LoaderCircle className="spin" size={14} /> : <Sparkles size={14} />}
                    Generate Summary
                  </Button>
                }
              >
                <div className="form-grid two">
                  <Field label="Resume Title">
                    <input
                      value={draft.title}
                      onChange={(event) => updateDraft({ ...draft, title: event.target.value })}
                    />
                  </Field>
                  <Field label="Professional Headline">
                    <input
                      value={draft.basics.headline}
                      onChange={(event) => updateBasics("headline", event.target.value)}
                    />
                  </Field>
                  <Field label="Full Name">
                    <input
                      value={draft.basics.fullName}
                      onChange={(event) => updateBasics("fullName", event.target.value)}
                    />
                  </Field>
                  <Field label="Email">
                    <input
                      value={draft.basics.email}
                      onChange={(event) => updateBasics("email", event.target.value)}
                    />
                  </Field>
                  <Field label="Phone">
                    <input
                      value={draft.basics.phone}
                      onChange={(event) => updateBasics("phone", event.target.value)}
                    />
                  </Field>
                  <Field label="Location">
                    <input
                      value={draft.basics.location}
                      onChange={(event) => updateBasics("location", event.target.value)}
                    />
                  </Field>
                  <Field label="Website / LinkedIn">
                    <input
                      value={draft.basics.website}
                      onChange={(event) => updateBasics("website", event.target.value)}
                    />
                  </Field>
                </div>

                <Field label="About / Summary">
                  <textarea
                    value={draft.summary}
                    onChange={(event) => updateDraft({ ...draft, summary: event.target.value })}
                    rows={5}
                  />
                </Field>
              </Section>

              <Section
                title="Skills"
                subtitle="Comma or line separated skills."
                actions={
                  <Button className="ghost-button" onClick={() => runAi("skills")} type="button">
                    {aiBusyKey === "skills" ? <LoaderCircle className="spin" size={14} /> : <WandSparkles size={14} />}
                    Suggest Skills
                  </Button>
                }
              >
                <Field label="Skills">
                  <textarea
                    value={draft.skills.join(", ")}
                    onChange={(event) => updateDraft({ ...draft, skills: parseSkills(event.target.value) })}
                    rows={4}
                  />
                </Field>
              </Section>

              <Section
                title="Work Experience"
                subtitle="Add roles and improve descriptions with AI."
                actions={
                  <Button className="ghost-button" onClick={addExperience} type="button">
                    <Plus size={14} />
                    Add Experience
                  </Button>
                }
              >
                <div className="stack-list">
                  {draft.experience.map((item) => (
                    <div key={item.id} className="subcard">
                      <div className="subcard-top">
                        <strong>{item.role || "New role"}</strong>
                        <div className="inline-actions">
                          <Button
                            className="ghost-button"
                            onClick={() => runAi("experience", item.id)}
                            type="button"
                          >
                            {aiBusyKey === `experience:${item.id}` ? (
                              <LoaderCircle className="spin" size={14} />
                            ) : (
                              <Sparkles size={14} />
                            )}
                            Improve
                          </Button>
                          <Button onClick={() => removeExperience(item.id)} type="button">
                            Remove
                          </Button>
                        </div>
                      </div>

                      <div className="form-grid two">
                        <Field label="Role">
                          <input value={item.role} onChange={(event) => updateExperience(item.id, "role", event.target.value)} />
                        </Field>
                        <Field label="Company">
                          <input value={item.company} onChange={(event) => updateExperience(item.id, "company", event.target.value)} />
                        </Field>
                        <Field label="Location">
                          <input
                            value={item.location}
                            onChange={(event) => updateExperience(item.id, "location", event.target.value)}
                          />
                        </Field>
                        <Field label="Start - End">
                          <div className="date-grid">
                            <input
                              value={item.startDate}
                              onChange={(event) => updateExperience(item.id, "startDate", event.target.value)}
                              placeholder="Start"
                            />
                            <input
                              value={item.endDate}
                              onChange={(event) => updateExperience(item.id, "endDate", event.target.value)}
                              placeholder="End"
                            />
                          </div>
                        </Field>
                      </div>

                      <Field label="Description">
                        <textarea
                          value={item.description}
                          onChange={(event) => updateExperience(item.id, "description", event.target.value)}
                          rows={4}
                        />
                      </Field>
                    </div>
                  ))}
                </div>
              </Section>

              <Section
                title="Education"
                subtitle="Keep only the most relevant entries."
                actions={
                  <Button className="ghost-button" onClick={addEducation} type="button">
                    <Plus size={14} />
                    Add Education
                  </Button>
                }
              >
                <div className="stack-list">
                  {draft.education.map((item) => (
                    <div key={item.id} className="subcard">
                      <div className="subcard-top">
                        <strong>{item.school || "New education entry"}</strong>
                        <Button onClick={() => removeEducation(item.id)} type="button">
                          Remove
                        </Button>
                      </div>

                      <div className="form-grid two">
                        <Field label="School">
                          <input value={item.school} onChange={(event) => updateEducation(item.id, "school", event.target.value)} />
                        </Field>
                        <Field label="Degree">
                          <input value={item.degree} onChange={(event) => updateEducation(item.id, "degree", event.target.value)} />
                        </Field>
                        <Field label="Location">
                          <input
                            value={item.location}
                            onChange={(event) => updateEducation(item.id, "location", event.target.value)}
                          />
                        </Field>
                        <Field label="Start - End">
                          <div className="date-grid">
                            <input
                              value={item.startDate}
                              onChange={(event) => updateEducation(item.id, "startDate", event.target.value)}
                              placeholder="Start"
                            />
                            <input
                              value={item.endDate}
                              onChange={(event) => updateEducation(item.id, "endDate", event.target.value)}
                              placeholder="End"
                            />
                          </div>
                        </Field>
                      </div>

                      <Field label="Description">
                        <textarea
                          value={item.description}
                          onChange={(event) => updateEducation(item.id, "description", event.target.value)}
                          rows={3}
                        />
                      </Field>
                    </div>
                  ))}
                </div>
              </Section>

              <Section
                title="Projects"
                subtitle="Add portfolio or assignment work."
                actions={
                  <Button className="ghost-button" onClick={addProject} type="button">
                    <Plus size={14} />
                    Add Project
                  </Button>
                }
              >
                <div className="stack-list">
                  {draft.projects.map((item) => (
                    <div key={item.id} className="subcard">
                      <div className="subcard-top">
                        <strong>{item.name || "New project"}</strong>
                        <Button onClick={() => removeProject(item.id)} type="button">
                          Remove
                        </Button>
                      </div>

                      <div className="form-grid two">
                        <Field label="Project Name">
                          <input value={item.name} onChange={(event) => updateProject(item.id, "name", event.target.value)} />
                        </Field>
                        <Field label="Link">
                          <input value={item.link} onChange={(event) => updateProject(item.id, "link", event.target.value)} />
                        </Field>
                      </div>

                      <Field label="Description">
                        <textarea
                          value={item.description}
                          onChange={(event) => updateProject(item.id, "description", event.target.value)}
                          rows={3}
                        />
                      </Field>
                    </div>
                  ))}
                </div>
              </Section>
            </>
          )}
        </section>

        <aside className="workspace-preview">
          <div className="panel preview-panel">
            <div className="preview-head">
              <div>
                <p className="eyebrow">Template Preview</p>
                <h2>{activePreviewTemplate.name}</h2>
                <p>{activePreviewTemplate.tagline}</p>
              </div>
              {draft?.hasPremium ? (
                <span className="pill premium-pill">
                  <Crown size={14} />
                  Premium Unlocked
                </span>
              ) : (
                <span className="pill">
                  {activePreviewTemplate.tier === "paid" ? <Lock size={14} /> : null}
                  {activePreviewTemplate.tier === "paid" ? "Locked Preview" : "Free Template"}
                </span>
              )}
            </div>

            {!deferredDraft ? (
              <div className="empty-state">
                <p>The preview appears here when a resume is selected.</p>
              </div>
            ) : (
              <div className="preview-stage">
                <div ref={previewTargetRef} className="preview-canvas">
                  <ResumePreview resume={toPayload(deferredDraft)} templateId={previewTemplateId} />
                </div>

                {isPreviewLocked ? (
                  <div className="locked-overlay">
                    <div className="locked-card">
                      <Lock size={18} />
                      <h3>Executive template is preview-only</h3>
                      <p>Simulated paid access is part of the assignment. Upgrade to unlock it for this resume.</p>
                      <Button className="primary" onClick={upgradeTemplateAccess} type="button">
                        <Crown size={15} />
                        Upgrade This Resume
                      </Button>
                    </div>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </aside>
      </section>
    </main>
  );
}
