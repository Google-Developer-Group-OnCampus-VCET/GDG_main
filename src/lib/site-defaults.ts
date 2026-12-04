import { chapter } from "@/content/chapter";
import { learningAreas } from "@/content/learning-areas";
import { team } from "@/content/team";
import type { ChapterSettings, NavLink, WorkshopDetails } from "@/types";

export const DEFAULT_CHAPTER_SETTINGS: ChapterSettings = {
  chapter,
  team,
  learningAreas,
  homeFaq: [
    {
      question: "Who can join GDG on Campus VCET?",
      answer:
        "Any student at Vidyavardhini's College of Engineering and Technology interested in learning and building with technology is welcome, regardless of branch or year.",
    },
    {
      question: "Do I need prior experience?",
      answer:
        "No. Sessions are designed to be approachable for beginners, with more advanced tracks for members who want to go deeper.",
    },
    {
      question: "How do I join?",
      answer:
        "Use the official chapter page to join the community — see the Join the community button above or visit the Join page for details.",
    },
    {
      question: "How will I know about upcoming events?",
      answer:
        "Announcements are shared through the community's official channels and listed on the Events page as they're confirmed.",
    },
    {
      question: "Are events always free?",
      answer:
        "Most community sessions are free, but cost depends on the specific event — check each event's details page before registering.",
    },
  ],
  joinFaq: [
    {
      question: "Is joining free?",
      answer:
        "Yes, joining the community itself is free. Individual events may have their own cost, noted on each event's page.",
    },
    {
      question: "What happens after I join?",
      answer:
        "You'll be connected to the chapter's official community channels, where announcements about upcoming sessions are shared.",
    },
    {
      question: "I'm new to programming — is this still for me?",
      answer: "Yes. The community welcomes members at every experience level.",
    },
  ],
  joinDescription:
    "Membership is managed through the official GDG community platform. Use the button below to join — it takes you to the verified chapter page.",
  aboutDescription: chapter.description,
  aboutCards: [
    {
      title: "What we do",
      description:
        "We run workshops, study sessions, and hands-on project work focused on web, AI/ML, cloud, and Android development — organized by and for VCET students.",
    },
    {
      title: "Who can take part",
      description: `Any student at ${chapter.institution} is welcome, regardless of branch, year, or prior experience.`,
    },
    {
      title: "Relationship to GDG",
      description:
        "GDG on Campus VCET is a community-run student chapter, independent of Google, that participates in the broader Google Developer Groups on Campus program.",
    },
    {
      title: "At VCET",
      description: `The chapter operates at ${chapter.institution}, bringing a developer community directly into campus life.`,
    },
  ],
};

function mergeChapterNav(storedNav?: NavLink[]): NavLink[] {
  const defaultNav = DEFAULT_CHAPTER_SETTINGS.chapter.nav;
  if (!Array.isArray(storedNav) || storedNav.length === 0) {
    return defaultNav;
  }

  const merged = [...storedNav];
  const existingHrefs = new Set(merged.map((item) => item.href));

  for (const defaultItem of defaultNav) {
    if (existingHrefs.has(defaultItem.href)) continue;

    if (defaultItem.href === "/speakers") {
      const eventsIdx = merged.findIndex((item) => item.href === "/events");
      if (eventsIdx !== -1) {
        merged.splice(eventsIdx + 1, 0, defaultItem);
        existingHrefs.add(defaultItem.href);
        continue;
      }
    }

    merged.push(defaultItem);
    existingHrefs.add(defaultItem.href);
  }

  return merged;
}

/**
 * Normalizes stored site settings against current chapter defaults so newly added
 * primary navigation tabs (like `/speakers`) appear even with older DB payloads.
 */
export function mergeChapterSettings(
  parsed?: Partial<ChapterSettings> | null
): ChapterSettings {
  if (!parsed) return DEFAULT_CHAPTER_SETTINGS;

  return {
    ...DEFAULT_CHAPTER_SETTINGS,
    ...parsed,
    chapter: {
      ...DEFAULT_CHAPTER_SETTINGS.chapter,
      ...(parsed.chapter || {}),
      nav: mergeChapterNav(parsed.chapter?.nav),
    },
    team: Array.isArray(parsed.team) ? parsed.team : DEFAULT_CHAPTER_SETTINGS.team,
    learningAreas: Array.isArray(parsed.learningAreas)
      ? parsed.learningAreas
      : DEFAULT_CHAPTER_SETTINGS.learningAreas,
    homeFaq: Array.isArray(parsed.homeFaq)
      ? parsed.homeFaq
      : DEFAULT_CHAPTER_SETTINGS.homeFaq,
    joinFaq: Array.isArray(parsed.joinFaq)
      ? parsed.joinFaq
      : DEFAULT_CHAPTER_SETTINGS.joinFaq,
    aboutCards: Array.isArray(parsed.aboutCards)
      ? parsed.aboutCards
      : DEFAULT_CHAPTER_SETTINGS.aboutCards,
  };
}

export function createStarterWorkshopDetails(options: {
  title: string;
  summary?: string;
  venueText?: string;
  capacity?: number;
  isOpen?: boolean;
}): WorkshopDetails {
  const cap = options.capacity ?? 120;
  return {
    headline: options.title,
    subheading:
      options.summary ||
      "Hands-on technical workshop organized by GDG on Campus VCET. Build real projects and earn your completion pass.",
    datesText: "Schedule TBD",
    venueText:
      options.venueText || "Vidyavardhini's College of Engineering and Technology, Vasai",
    seatsText: `Limited to ${cap} Seats`,
    badgeText: "GDG on Campus VCET",
    capacity: cap,
    initialRegisteredCount: 0,
    pillars: [],
    learningObjectives: [],
    personas: [],
    prepRequirements: [],
    faq: [],
    agenda: [],
    speakers: [],
    sponsors: [],
    speakersTbd: true,
    showSponsors: false,
    registrationConfig: {
      isOpen: options.isOpen ?? true,
      price: 0,
      currency: "INR",
      tracks: [
        {
          id: "general",
          name: "General Admission",
          description: `Full access pass for ${options.title}.`,
          badge: "MAIN TRACK",
          icon: "confirmation_number",
        },
      ],
      departments: [
        "Computer Engg",
        "Information Tech",
        "AI & Data Science",
        "Electronics & Telecomm",
        "Civil / Mechanical",
        "Other Engineering",
      ],
      yearsOfStudy: ["1st Year", "2nd Year", "3rd Year", "4th Year"],
      experienceLevels: ["Beginner", "Intermediate", "Advanced"],
    },
  };
}
