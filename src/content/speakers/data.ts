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
   * Local image path inside `public/images/...`.
   * Leave empty (`""`) to render the built-in initials portrait placeholder.
   */
  photo: string;
  /**
   * Uploaded QR code image inside `public/images/team/qr/...`.
   * When empty, a crisp SVG QR code is generated from `profileUrl`.
   */
  qrImage: string;
  /**
   * Target URL encoded inside the QR code (`profileUrl` / digital card / LinkedIn).
   */
  profileUrl: string;
  profileLabel: string;
  /**
   * Verified LinkedIn profile URL for every speaker.
   */
  linkedinUrl: string;
  /**
   * Optional verified GitHub profile URL.
   */
  githubUrl?: string;
  accent: GdgAccentColor;
}

export const speakersPageMeta = {
  eyebrow: "Dev to Cloud: Zero to Hero · Speaker Lineup",
  title: "Meet Our 7 Speakers",
  description:
    "Explore each speaker's background, session focus, and scan their personal QR code or open their LinkedIn profile to connect directly.",
};

export const speakersData: SpeakerProfile[] = [
  {
    id: "speaker-01",
    number: "01",
    name: "Suraj Phirke",
    role: "Founder and CTO",
    organization: "Dimensity Labs",
    trackOrDay: "Day 1 · BUILD",
    sessionTitle: "Modern Full-Stack Web Architecture & Frontend Foundations",
    bio: "Founder and CTO at Dimensity Labs and Full-Stack & AI/LLM Engineer from VCET. Builds B2B SaaS platforms and AI/RAG web applications with Next.js, TypeScript, and Python.",
    highlights: ["Next.js", "TypeScript", "AI/LLM Systems"],
    photo: "/images/team/suraj-phirke.jpg",
    qrImage: "/images/team/qr/suraj.jpeg",
    profileUrl: "https://www.surajphirke.in/card",
    profileLabel: "Digital Card",
    linkedinUrl: "https://www.linkedin.com/in/suraj-phirke",
    githubUrl: "https://github.com/Surajphirke3",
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
    bio: "Founding Engineer and CTO at Phodeco and GDG on Campus VCET Organizer. Leads engineering architecture and mentors student developers on shipping full-stack products.",
    highlights: ["Backend Systems", "Mobile Development", "Product Architecture"],
    photo: "/images/team/dhruv-jain.jpg",
    qrImage: "/images/team/qr/dhrruvqr.jpeg",
    profileUrl: "https://dhruvjain.pages.dev",
    profileLabel: "Portfolio",
    linkedinUrl: "https://www.linkedin.com/in/dhruv-jain-0ab564251/",
    githubUrl: "https://github.com/dhruvjaink07",
    accent: "red",
  },
  {
    id: "speaker-03",
    number: "03",
    name: "Sujal Vaishnav",
    role: "SDE 1",
    organization: "TCS",
    trackOrDay: "Day 2 · INTELLIGENCE",
    sessionTitle: "Semantic Search, Vector Databases & Scalable Backends",
    bio: "Software Development Engineer (SDE 1) at TCS building Python, FastAPI, React, and semantic vector-search applications backed by embeddings and modern AI tooling.",
    highlights: ["Python & FastAPI", "Vector Databases", "Full-Stack"],
    photo: "/images/team/sujal-vaishnav.jpg",
    qrImage: "/images/team/qr/sujal.jpeg",
    profileUrl: "https://www.linkedin.com/in/sujal-vaishnav-0a9aa2297/",
    profileLabel: "LinkedIn Profile",
    linkedinUrl: "https://www.linkedin.com/in/sujal-vaishnav-0a9aa2297/",
    githubUrl: "https://github.com/Sujal30-creator",
    accent: "green",
  },
  {
    id: "speaker-04",
    number: "04",
    name: "Nihar Kore",
    role: "AI Engineer",
    organization: "TCS",
    trackOrDay: "Day 2 · INTELLIGENCE",
    sessionTitle: "Production AI Engineering & Intelligent Agent Pipelines",
    bio: "AI Engineer at TCS working on machine learning classification models, Retrieval-Augmented Generation (RAG) assistants, and intelligent production workflows.",
    highlights: ["Machine Learning", "RAG Assistants", "Production AI"],
    photo: "/images/team/nihar-kore.png",
    qrImage: "/images/team/qr/nihar.jpeg",
    profileUrl: "https://www.linkedin.com/in/nihar-kore/",
    profileLabel: "LinkedIn Profile",
    linkedinUrl: "https://www.linkedin.com/in/nihar-kore/",
    githubUrl: "https://github.com/NIKO-2182",
    accent: "yellow",
  },
  {
    id: "speaker-05",
    number: "05",
    name: "Yash Chavan",
    role: "SWE CE",
    organization: "BrowserStack",
    trackOrDay: "Day 3 · DEPLOY",
    sessionTitle: "Cloud Infrastructure, Reliability & Developer Workflows",
    bio: "Software Engineer (Customer Engineering) at BrowserStack and VCET alumnus focused on scalable backend systems, Docker, CI/CD, and cloud developer workflows.",
    highlights: ["Cloud & Docker", "CI/CD", "Developer Reliability"],
    photo: "/images/team/yash-chavan.jpg",
    qrImage: "/images/team/qr/yash.jpeg",
    profileUrl: "https://yashcdev.in/",
    profileLabel: "Portfolio",
    linkedinUrl: "https://www.linkedin.com/in/yashcdev",
    githubUrl: "https://github.com/yashcdev",
    accent: "blue",
  },
  {
    id: "speaker-06",
    number: "06",
    name: "Bhavesh Varma",
    role: "CTO",
    organization: "Dialphone",
    trackOrDay: "Day 3 · DEPLOY",
    sessionTitle: "Production Infrastructure, Docker, Kubernetes & CI/CD",
    bio: "CTO at Dialphone with production infrastructure experience across Docker, Kubernetes, CI/CD, and applied AI systems—helping teams scale from prototype to production.",
    highlights: ["Kubernetes & CI/CD", "Docker & Cloud", "Tech Leadership"],
    photo: "/images/team/bhavesh-varma.jpg",
    qrImage: "/images/team/qr/bhaveshqr.jpeg",
    profileUrl: "https://www.linkedin.com/in/bhavesh-varma-a3aa0427b/",
    profileLabel: "LinkedIn Profile",
    linkedinUrl: "https://www.linkedin.com/in/bhavesh-varma-a3aa0427b/",
    githubUrl: "https://github.com/radheradhe01",
    accent: "green",
  },
  {
    id: "speaker-07",
    number: "07",
    name: "Ritesh Gharat",
    role: "Applied AI Engineer",
    organization: "Vinova Lab AI Solution",
    trackOrDay: "Day 4 · SCALE",
    sessionTitle: "Security Best Practices, Production Hardening & Showcase",
    bio: "Applied AI Engineer at Vinova Lab AI Solution and VCET Computer Engineering builder working across AI, full-stack systems, edge inference, and embedded devices.",
    highlights: ["Security Best Practices", "Applied AI", "Production Systems"],
    photo: "/images/team/ritesh-gharat.jpg",
    qrImage: "/images/team/qr/ritesh.jpeg",
    profileUrl: "https://riteshgharat.github.io",
    profileLabel: "Portfolio",
    linkedinUrl: "https://www.linkedin.com/in/riteshgharat",
    githubUrl: "https://github.com/riteshgharat",
    accent: "red",
  },
];
