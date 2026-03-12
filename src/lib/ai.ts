import { type ExperienceItem, type ResumeInput } from "@/types/resume";

function trimSentence(sentence: string) {
  return sentence.replace(/\s+/g, " ").trim();
}

function buildSkillSuggestions(resume: ResumeInput) {
  const seed = new Set(resume.skills);
  const headline = `${resume.basics.headline} ${resume.summary} ${resume.projects.map((item) => item.description).join(" ")}`.toLowerCase();

  const rules: Array<[string, string[]]> = [
    ["design", ["Design Systems", "User Research", "Wireframing"]],
    ["frontend", ["React", "Next.js", "Responsive Design"]],
    ["developer", ["TypeScript", "API Integration", "Testing"]],
    ["product", ["Stakeholder Management", "Roadmapping", "Analytics"]],
    ["data", ["SQL", "Dashboards", "Data Storytelling"]],
  ];

  for (const [keyword, suggestions] of rules) {
    if (headline.includes(keyword)) {
      for (const suggestion of suggestions) {
        seed.add(suggestion);
      }
    }
  }

  return Array.from(seed).slice(0, 12);
}

function buildSummary(resume: ResumeInput) {
  const latestExperience = resume.experience.find((item) => item.role || item.company);
  const topSkills = buildSkillSuggestions(resume).slice(0, 4).join(", ");
  const role = latestExperience?.role || resume.basics.headline || "professional";
  const company = latestExperience?.company ? ` with recent impact at ${latestExperience.company}` : "";

  return trimSentence(
    `${resume.basics.fullName || "This candidate"} is a ${role}${company}. Delivers strong execution across ${topSkills || "cross-functional collaboration"}, with a focus on clear communication, measurable outcomes, and polished end-user experiences.`,
  );
}

function improveExperience(item: ExperienceItem | undefined, resume: ResumeInput) {
  const focus = resume.skills.slice(0, 3).join(", ");
  const role = item?.role || "Contributor";
  const company = item?.company || "the team";

  return trimSentence(
    `Led delivery as ${role} at ${company}, turning requirements into reliable outcomes through stakeholder collaboration, structured execution, and improvements across ${focus || "product quality and team operations"}.`,
  );
}

async function requestOpenAi(prompt: string) {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return null;
  }

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      input: prompt,
    }),
  });

  if (!response.ok) {
    return null;
  }

  const payload = (await response.json()) as { output_text?: string };
  return payload.output_text?.trim() || null;
}

export async function generateAiContent(input: {
  mode: "summary" | "skills" | "experience";
  resume: ResumeInput;
  itemId?: string;
}) {
  const { mode, resume, itemId } = input;

  if (mode === "summary") {
    const prompt = `Write a concise professional resume summary in 2 sentences using this JSON: ${JSON.stringify(resume)}`;
    const remote = await requestOpenAi(prompt).catch(() => null);

    return {
      content: remote || buildSummary(resume),
    };
  }

  if (mode === "skills") {
    const prompt = `Suggest 8 resume skills as a JSON array based on this data: ${JSON.stringify(resume)}`;
    const remote = await requestOpenAi(prompt).catch(() => null);

    if (remote) {
      const parsed = remote
        .replace(/[\[\]"]/g, "")
        .split(",")
        .map((value) => value.trim())
        .filter(Boolean);

      if (parsed.length > 0) {
        return {
          content: parsed.slice(0, 12),
        };
      }
    }

    return {
      content: buildSkillSuggestions(resume),
    };
  }

  const currentItem = resume.experience.find((item) => item.id === itemId) ?? resume.experience[0];
  const prompt = `Improve this work experience description into one strong resume bullet paragraph. Experience: ${JSON.stringify(currentItem)} Resume: ${JSON.stringify(resume)}`;
  const remote = await requestOpenAi(prompt).catch(() => null);

  return {
    content: remote || improveExperience(currentItem, resume),
  };
}
