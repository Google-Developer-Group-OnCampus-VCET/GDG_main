export interface ChallengeCapability {
  id: string;
  title: string;
  description: string;
  icon: string;
  tag: string;
}

export interface ChallengeJudgingCriterion {
  id: string;
  order: number;
  title: string;
  weight: number;
  accentColor: string;
  description: string;
}

export interface ChallengePerformanceTarget {
  metric: string;
  target: string;
  note: string;
}

export interface ChallengeArchitectureLayer {
  layer: string;
  responsibility: string;
  examples: string;
}

export interface ChallengeTechOption {
  area: string;
  options: string;
  notes: string;
}

/**
 * Set this to the external registration / submission portal URL when ready.
 * While empty (""), the bottom CTA button remains locked ("Locked for now").
 */
export const CHALLENGE_PORTAL_URL = "https://forms.gle/jZaEh8n4NYMNFtok6";

export const CHALLENGE_CONTENT = {
  badge: "GDG on Campus VCET · Mini Hackathon",
  title: "Build the Most Reliable AI Voice Agent",
  subtitle:
    "Build an AI-powered Voice Agent that interacts with users through natural conversations, understands intent, and handles real tasks like appointment booking — fast, reliable, safe, and cost-efficient.",
  teamSizeLabel: "1 – 4 Participants",
  winnersLabel: "3 Winning Teams · Cash Prizes",
  internshipLabel: "Top 25 Teams/Participants · Direct Paid Internship Interviews",
  registrationNote: "Submission deadline: 5th December, 11:59 PM IST",

  highlights: [
    {
      label: "Team Size",
      value: "1 – 4 Participants",
      subtext: "Solo, Duo, Trio, or Squad (up to 4)",
      icon: "groups",
      accent: "#4285F4",
    },
    {
      label: "Winners & Cash Prizes",
      value: "3 Winning Teams",
      subtext: "Cash prize for all 3 winners",
      icon: "emoji_events",
      accent: "#FBBC05",
    },
    {
      label: "Career Opportunity",
      value: "Top 25 Shortlisted",
      subtext: "Direct Paid Internship interview opportunity",
      icon: "work",
      accent: "#34A853",
    },
  ],

  problemStatement: {
    code: "PS-01 · AI VOICE AGENT",
    headline: "Understand · Act · Verify · Recover · Improve",
    summary:
      "Build an AI-powered Voice Agent that can interact with users through natural conversations, understand their intent, and efficiently handle tasks such as appointment booking and related queries while remaining fast, reliable, and cost-effective.",
    deepDive:
      "The challenge is to build a production-minded AI voice agent — not merely a chatbot that speaks. Your agent should understand callers, retrieve accurate business information from a knowledge base, execute real workflows through APIs, verify that actions succeeded, recover gracefully from errors, and hand off to a human with context when necessary. It must never invent information or claim an action succeeded without backend confirmation.",
    principles: [
      {
        step: "Understand",
        desc: "Recognize natural speech, intent, interruptions (barge-in), and multi-turn context.",
      },
      {
        step: "Act",
        desc: "Query approved knowledge bases and execute real booking/rescheduling/cancellation APIs.",
      },
      {
        step: "Verify",
        desc: "Confirm backend success before speaking — zero false booking confirmations.",
      },
      {
        step: "Recover",
        desc: "Handle API timeouts, unavailable slots, and failed transfers gracefully.",
      },
      {
        step: "Improve",
        desc: "Measure latency, cost per resolved call, and regression-test edge cases.",
      },
    ],
  },

  capabilities: [
    {
      id: "cap-1",
      title: "Natural Voice & Barge-In",
      description:
        "Accept inbound voice (telephony or real-time browser WebRTC), stream responses for low first-audio latency, and stop speaking immediately when the caller interrupts.",
      icon: "record_voice_over",
      tag: "Core Voice",
    },
    {
      id: "cap-2",
      title: "Knowledge Base & Intent",
      description:
        "Answer business queries using approved knowledge sources (RAG/docs) without hallucinating unsupported answers.",
      icon: "menu_book",
      tag: "Grounded AI",
    },
    {
      id: "cap-3",
      title: "Real Workflow Execution",
      description:
        "Complete at least 3 end-to-end workflows (e.g., book, reschedule, cancel appointments) backed by deterministic APIs and database persistence.",
      icon: "event_available",
      tag: "Tool Calling",
    },
    {
      id: "cap-4",
      title: "Safety & Identity Verification",
      description:
        "Verify caller identity before modifying records, ask confirmation before destructive changes, and never claim success without backend confirmation.",
      icon: "verified_user",
      tag: "Safety",
    },
    {
      id: "cap-5",
      title: "Human Handoff & Recovery",
      description:
        "Escalate to a human agent with a concise call summary, and offer a clear fallback if APIs time out or transfers fail.",
      icon: "support_agent",
      tag: "Resilience",
    },
    {
      id: "cap-6",
      title: "Cost & Latency Observability",
      description:
        "Track turn latency, token/TTS usage, and compute your Cost per Successfully Resolved Call with logs and traces.",
      icon: "speed",
      tag: "Metrics",
    },
    {
      id: "cap-7",
      title: "MCP Tool Integration",
      description:
        "Be capable of calling Model Context Protocol (MCP) tools to securely receive context and share structured data across external services.",
      icon: "extension",
      tag: "MCP",
    },
  ] satisfies ChallengeCapability[],

  architectureLayers: [
    {
      layer: "Caller Interface & Audio",
      responsibility: "Receive/deliver audio & manage session lifecycle",
      examples: "Browser WebRTC, Phone / SIP gateway, real-time media",
    },
    {
      layer: "Speech Input (STT + VAD)",
      responsibility: "Speech recognition, voice activity & semantic turn detection",
      examples: "Deepgram or equivalent streaming STT + VAD",
    },
    {
      layer: "Agent Orchestration",
      responsibility: "Intent, conversation state, policy, model routing",
      examples: "LiveKit Agents, Pipecat, or custom modular runtime",
    },
    {
      layer: "Knowledge & Tool Execution",
      responsibility: "Approved facts retrieval + deterministic backend APIs",
      examples: "RAG / Document store + Booking, CRM, Messaging APIs",
    },
    {
      layer: "Speech Output (TTS)",
      responsibility: "Generate & stream natural audio with barge-in support",
      examples: "Cartesia, ElevenLabs, or equivalent low-latency TTS",
    },
    {
      layer: "Quality & Observability",
      responsibility: "Trace calls, evaluate scenarios, monitor latency & cost",
      examples: "Call transcripts, tool logs, regression suite, cost tracker",
    },
  ] satisfies ChallengeArchitectureLayer[],

  suggestedTech: [
    {
      area: "Voice-Agent Runtime",
      options: "LiveKit Agents or Pipecat",
      notes: "Modular real-time voice pipelines (platform-agnostic).",
    },
    {
      area: "Speech-to-Text (STT)",
      options: "Deepgram or equivalent streaming STT",
      notes: "Evaluate recognition quality, languages, and streaming latency.",
    },
    {
      area: "LLM & Routing",
      options: "Fast general model + optional stronger model",
      notes: "Route routine turns to fast models and complex turns to stronger ones.",
    },
    {
      area: "Text-to-Speech (TTS)",
      options: "Cartesia, ElevenLabs, or equivalent",
      notes: "Compare naturalness, first-audio latency, and cost per minute.",
    },
    {
      area: "Data & Sandbox APIs",
      options: "PostgreSQL + Mock Calendar / CRM / Messaging APIs",
      notes: "Keep business rules deterministic and testable.",
    },
  ] satisfies ChallengeTechOption[],

  deliverables: [
    "A working AI voice agent with a live or recorded demonstration.",
    "Source code repository with clear setup instructions.",
    "A working business knowledge base and connected sandbox tools.",
    "At least three complete business workflows (e.g., book, reschedule, cancel).",
    "A simulated caller test suite + demonstration of at least one failure & recovery.",
    "A performance & cost report (including Cost per Successfully Resolved Call).",
    "A short architecture explanation and description of latency/cost optimizations.",
  ],

  performanceTargets: [
    {
      metric: "Task Completion",
      target: "≥ 85%",
      note: "Across agreed main caller scenarios",
    },
    {
      metric: "False Booking Confirmations",
      target: "0",
      note: "Claiming booking without backend confirmation is a critical failure",
    },
    {
      metric: "Unsupported Hallucinations",
      target: "≤ 2%",
      note: "Tested against questions outside the knowledge base",
    },
    {
      metric: "P95 Turn Latency",
      target: "≤ 2.0 sec",
      note: "End-of-user-turn to first agent audio response",
    },
    {
      metric: "Transfer Success Rate",
      target: "≥ 98%",
      note: "Valid transfer attempts with context summary",
    },
  ] satisfies ChallengePerformanceTarget[],

  judgingCriteria: [
    {
      id: "jc-1",
      order: 1,
      title: "Conversation Quality & Naturalness",
      weight: 20,
      accentColor: "#4285F4",
      description:
        "Human-like conversation ability, conversational naturalness, listening, turn-taking, interruption (barge-in) handling, and overall caller experience.",
    },
    {
      id: "jc-2",
      order: 2,
      title: "Task Completion",
      weight: 20,
      accentColor: "#34A853",
      description:
        "Whether real workflows (like appointment booking, rescheduling, cancellation, and query resolution) finish accurately and are verified by backend results.",
    },
    {
      id: "jc-3",
      order: 3,
      title: "Cost Efficiency",
      weight: 15,
      accentColor: "#FBBC05",
      description:
        "Cost per call and, most importantly, Cost per Successfully Resolved Call — balancing audio/prompt caching, model routing, and context compression.",
    },
    {
      id: "jc-4",
      order: 4,
      title: "Latency & Speed",
      weight: 15,
      accentColor: "#EA4335",
      description:
        "Time to first audio and end-of-turn-to-response time using streaming STT/LLM/TTS pipelines.",
    },
    {
      id: "jc-5",
      order: 5,
      title: "Reliability & Failure Recovery",
      weight: 10,
      accentColor: "#1a73e8",
      description:
        "Tool execution success, graceful recovery when APIs time out or transfers fail, call continuity, and predictable behavior.",
    },
    {
      id: "jc-6",
      order: 6,
      title: "Integration Flexibility",
      weight: 10,
      accentColor: "#006e2c",
      description:
        "Quality of API design, modularity, and ability to swap STT, LLM, TTS, or business tool providers cleanly.",
    },
    {
      id: "jc-7",
      order: 7,
      title: "Security & Operational Readiness",
      weight: 5,
      accentColor: "#b51b15",
      description:
        "Caller identity checks, backend authorization, data privacy, auditability, and safe deployment practices.",
    },
    {
      id: "jc-8",
      order: 8,
      title: "Attendance in the Zero to Hero Workshop",
      weight: 5,
      accentColor: "#4285F4",
      description:
        "Active participation and verified attendance across the Dev to Cloud: Zero to Hero workshop sessions.",
    },
  ] satisfies ChallengeJudgingCriterion[],

  testScenarios: [
    "Caller asks a straightforward business-hours question.",
    "Caller asks a question whose answer is not in the knowledge base.",
    "Caller books an appointment using a valid available slot.",
    "Requested slot becomes unavailable before the booking is committed.",
    "Caller asks to reschedule an existing appointment.",
    "Caller interrupts (barges in) while the agent is speaking.",
    "Caller speaks with background noise or uses mixed-language / Hinglish phrases.",
    "Caller asks to speak to a human (and fallback if human is unavailable).",
    "Connected API times out — agent recovers without falsely claiming success.",
    "Caller attempts to access another customer's protected information.",
  ],

  innovationTrack: {
    title: "Signature Innovation Track: Self-Improving Voice Agent",
    description:
      "Want to stand out for the Grand Prize? Build a controlled improvement loop that analyzes failed or escalated call transcripts, groups recurring gaps into themes, recommends a new skill or KB fix, generates a regression test, validates a draft config, and requests human operator approval before deploying.",
  },
} as const;
