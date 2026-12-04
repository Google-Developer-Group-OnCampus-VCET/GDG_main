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
   * Local image path inside `public/images/...` (e.g. "/images/speakers/suraj-phirke.jpg").
   * Leave empty (`""`) to render the built-in initials portrait placeholder until photos are provided.
   */
  photo: string;
  /**
   * Optional custom QR image path inside `public/images/...` (e.g. "/images/speakers/qr-01.png").
   * When empty, a crisp SVG QR code is automatically generated from `profileUrl`.
   */
  qrImage?: string;
  /**
   * Exact URL encoded into the scannable QR code when `qrImage` is not provided.
   */
  profileUrl: string;
  profileLabel: string;
  accent: GdgAccentColor;
}

export const speakersPageMeta = {
  eyebrow: "Dev to Cloud: Zero to Hero · Speaker Lineup",
  title: "Meet Our 7 Speakers",
  description:
    "Explore each speaker's role, session focus, and scan their personal QR code to connect directly.",
};

/**
 * Single source of truth for the `/speakers` showcase page.
 * Drop speaker photos and QR images/URLs here as they are finalized.
 */
export const speakersData: SpeakerProfile[] = [
  {
    id: "speaker-01",
    number: "01",
    name: "Suraj Phirke",
    role: "Founder and CTO",
    organization: "Dimensity Labs",
    trackOrDay: "Day 1 · BUILD",
    sessionTitle: "Modern Full-Stack Web Architecture & Frontend Foundations",
    bio: "Founder and CTO at Dimensity Labs. Leading technical architecture and guiding participants through building production-ready full-stack web applications.",
    highlights: ["Full-Stack Architecture", "Next.js", "Product Engineering"],
    photo: "/images/team/suraj-phirke.jpg",
    qrImage: "",
    profileUrl: "https://www.linkedin.com/in/suraj-phirke-placeholder",
    profileLabel: "Profile QR",
    accent: "blue",
  },
  {
    id: "speaker-02",
    number: "02",
    name: "Dhruv Jain",
    role: "Founding Engineer and CTO",
    organization: "Phodeco",
    trackOrDay: "Day 1 · BUILD",
    sessionTitle: "Backend APIs, Database Modeling & System Integration",
    bio: "Founding Engineer and CTO at Phodeco. Mentoring developers on structuring clean backend APIs, reliable data flows, and end-to-end system integration.",
    highlights: ["Backend Systems", "API Design", "System Integration"],
    photo: "/images/team/dhruv-jain.jpg",
    qrImage: "",
    profileUrl: "https://www.linkedin.com/in/dhruv-jain-placeholder",
    profileLabel: "Profile QR",
    accent: "red",
  },
  {
    id: "speaker-03",
    number: "03",
    name: "Ritesh Gharat",
    role: "Applied AI Engineer",
    organization: "Vinova Lab AI Solution",
    trackOrDay: "Day 2 · INTELLIGENCE",
    sessionTitle: "Applied AI, Embeddings & Grounded RAG Workflows",
    bio: "Applied AI Engineer at Vinova Lab AI Solution. Focused on taking generative AI from prototypes into practical, retrieval-grounded applications.",
    highlights: ["Applied AI", "RAG Systems", "Embeddings"],
    photo: "/images/team/ritesh-gharat.jpg",
    qrImage: "",
    profileUrl: "https://www.linkedin.com/in/ritesh-gharat-placeholder",
    profileLabel: "Profile QR",
    accent: "green",
  },
  {
    id: "speaker-04",
    number: "04",
    name: "Sujal Vaishnav",
    role: "SDE 1",
    organization: "TCS",
    trackOrDay: "Day 2 · INTELLIGENCE",
    sessionTitle: "Software Engineering Practices & Scalable Integrations",
    bio: "Software Development Engineer (SDE 1) at TCS. Sharing enterprise engineering practices, clean code patterns, and reliable application workflows.",
    highlights: ["Software Engineering", "Clean Code", "Backend Integrations"],
    photo: "",
    qrImage: "",
    profileUrl: "https://www.linkedin.com/in/sujal-vaishnav-placeholder",
    profileLabel: "Profile QR",
    accent: "yellow",
  },
  {
    id: "speaker-05",
    number: "05",
    name: "Nihar Kore",
    role: "AI Engineer",
    organization: "TCS",
    trackOrDay: "Day 3 · DEPLOY",
    sessionTitle: "Production AI Engineering & Intelligent Agent Pipelines",
    bio: "AI Engineer at TCS. Working on production AI systems, tool-using agents, and bridging intelligent workflows into real-world software.",
    highlights: ["AI Engineering", "Agent Pipelines", "Production AI"],
    photo: "",
    qrImage: "",
    profileUrl: "https://www.linkedin.com/in/nihar-kore-placeholder",
    profileLabel: "Profile QR",
    accent: "blue",
  },
  {
    id: "speaker-06",
    number: "06",
    name: "Yash Chavan",
    role: "SWE CE",
    organization: "BrowserStack",
    trackOrDay: "Day 3 · DEPLOY",
    sessionTitle: "Cloud Infrastructure, Reliability & Developer Workflows",
    bio: "Software Engineer (Customer Engineering) at BrowserStack. Helping developers ship reliable, well-tested software across cloud environments.",
    highlights: ["Cloud Testing", "CI/CD", "Developer Reliability"],
    photo: "",
    qrImage: "",
    profileUrl: "https://www.linkedin.com/in/yash-chavan-placeholder",
    profileLabel: "Profile QR",
    accent: "green",
  },
  {
    id: "speaker-07",
    number: "07",
    name: "Bhavesh Varma",
    role: "CTO",
    organization: "Dialphone",
    trackOrDay: "Day 4 · SCALE",
    sessionTitle: "Scaling Production Architectures, Security & Showcase",
    bio: "CTO at Dialphone. Guiding teams on production readiness, security hardening, and scaling full-stack and AI products from campus demos to real users.",
    highlights: ["System Scaling", "Security Hardening", "Tech Leadership"],
    photo: "",
    qrImage: "",
    profileUrl: "https://www.linkedin.com/in/bhavesh-varma-placeholder",
    profileLabel: "Profile QR",
    accent: "red",
  },
];
