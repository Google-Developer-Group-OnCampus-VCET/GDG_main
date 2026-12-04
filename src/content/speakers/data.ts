export type GdgAccentColor = "blue" | "red" | "yellow" | "green";

export interface SpeakerProfile {
  id: string;
  number: string;
  name: string;
  role: string;
  organization: string;
  trackOrDay: string;
  sessionTitle: string;
  bio: string;
  highlights: string[];
  /**
   * Local image path inside `public/images/...` (for example: "/images/team/suraj-phirke.jpg").
   * Leave empty (`""`) to render the built-in initials portrait placeholder until photos are added.
   */
  photo: string;
  /**
   * Exact URL encoded into the scannable QR code (LinkedIn, GitHub, Portfolio, or GDG profile).
   */
  profileUrl: string;
  profileLabel: string;
  accent: GdgAccentColor;
}

export const speakersPageMeta = {
  eyebrow: "Dev to Cloud: Zero to Hero · Speaker Lineup",
  title: "Meet Our 7 Speakers",
  description:
    "Explore each speaker's session, background, and scan their personal QR code to connect directly on LinkedIn, GitHub, or their developer profile.",
};

/**
 * Single source of truth for the `/speakers` showcase page.
 * Replace the 7 placeholder profiles below with real speaker names, photos, bios, and profile URLs.
 */
export const speakersData: SpeakerProfile[] = [
  {
    id: "speaker-01",
    number: "01",
    name: "Speaker Name 01",
    role: "Lead Role / Designation",
    organization: "Organization / GDG on Campus VCET",
    trackOrDay: "Day 1 · BUILD",
    sessionTitle: "Modern Full-Stack Web Architecture & Frontend Foundations",
    bio: "Placeholder bio for Speaker 01. Replace with a short 2-line introduction covering their engineering focus, community work, and what participants learn in their session.",
    highlights: ["Next.js App Router", "TypeScript", "UI Architecture"],
    photo: "",
    profileUrl: "https://www.linkedin.com/in/speaker-01-placeholder",
    profileLabel: "LinkedIn Profile",
    accent: "blue",
  },
  {
    id: "speaker-02",
    number: "02",
    name: "Speaker Name 02",
    role: "Backend & API Architect",
    organization: "Organization / Company",
    trackOrDay: "Day 1 · BUILD",
    sessionTitle: "FastAPI, Pydantic Validation & Async MongoDB Design",
    bio: "Placeholder bio for Speaker 02. Share their background in Python backend engineering, REST API contracts, and guiding students from zero to working full-stack apps.",
    highlights: ["FastAPI", "PyMongo Async", "API Security"],
    photo: "",
    profileUrl: "https://www.linkedin.com/in/speaker-02-placeholder",
    profileLabel: "LinkedIn Profile",
    accent: "red",
  },
  {
    id: "speaker-03",
    number: "03",
    name: "Speaker Name 03",
    role: "AI / ML Engineer",
    organization: "Organization / Company",
    trackOrDay: "Day 2 · INTELLIGENCE",
    sessionTitle: "Embeddings, Vector Search & Grounded RAG Systems",
    bio: "Placeholder bio for Speaker 03. Highlight their work with large language models, retrieval-augmented generation, and turning campus documents into reliable AI knowledge bases.",
    highlights: ["Gemini API", "Vector Search", "Grounded RAG"],
    photo: "",
    profileUrl: "https://www.linkedin.com/in/speaker-03-placeholder",
    profileLabel: "LinkedIn Profile",
    accent: "green",
  },
  {
    id: "speaker-04",
    number: "04",
    name: "Speaker Name 04",
    role: "Agentic AI Specialist",
    organization: "Organization / Company",
    trackOrDay: "Day 2 · INTELLIGENCE",
    sessionTitle: "Tool-Calling AI Agents & Prompt Evaluation",
    bio: "Placeholder bio for Speaker 04. Describe their experience building autonomous tool-using agents, evaluation pipelines, and practical guardrails for production AI.",
    highlights: ["Tool Calling", "Agent Workflows", "Evaluations"],
    photo: "",
    profileUrl: "https://github.com/speaker-04-placeholder",
    profileLabel: "GitHub Profile",
    accent: "yellow",
  },
  {
    id: "speaker-05",
    number: "05",
    name: "Speaker Name 05",
    role: "Cloud & DevOps Engineer",
    organization: "Organization / Company",
    trackOrDay: "Day 3 · DEPLOY",
    sessionTitle: "Containerizing Full-Stack Apps for Google Cloud Run",
    bio: "Placeholder bio for Speaker 05. Cover their expertise in Docker multi-stage builds, serverless containers, and scaling student applications cleanly on Google Cloud.",
    highlights: ["Docker", "Cloud Run", "Serverless"],
    photo: "",
    profileUrl: "https://www.linkedin.com/in/speaker-05-placeholder",
    profileLabel: "LinkedIn Profile",
    accent: "blue",
  },
  {
    id: "speaker-06",
    number: "06",
    name: "Speaker Name 06",
    role: "Platform & CI/CD Engineer",
    organization: "Organization / Company",
    trackOrDay: "Day 3 · DEPLOY",
    sessionTitle: "Secret Manager, GitHub Actions & Cloud Cost Governance",
    bio: "Placeholder bio for Speaker 06. Add notes on how they teach automated CI/CD workflows, zero-leak secret management, and production budget alerts.",
    highlights: ["GitHub Actions", "Secret Manager", "CI/CD"],
    photo: "",
    profileUrl: "https://www.linkedin.com/in/speaker-06-placeholder",
    profileLabel: "LinkedIn Profile",
    accent: "green",
  },
  {
    id: "speaker-07",
    number: "07",
    name: "Speaker Name 07",
    role: "Security & Production Lead",
    organization: "Organization / Company",
    trackOrDay: "Day 4 · SCALE",
    sessionTitle: "Production Hardening, Prompt-Injection Defense & Showcase",
    bio: "Placeholder bio for Speaker 07. Summarize their focus on application security audits, tenant data isolation, and mentoring teams for the final showcase.",
    highlights: ["Security Audit", "Data Isolation", "Live Showcase"],
    photo: "",
    profileUrl: "https://www.linkedin.com/in/speaker-07-placeholder",
    profileLabel: "LinkedIn Profile",
    accent: "red",
  },
];
