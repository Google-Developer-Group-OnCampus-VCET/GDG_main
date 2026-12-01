export type ModuleGroup =
  | "getting-started"
  | "setup"
  | "day-1"
  | "upcoming"
  | "support";

export type ImplementationBadge =
  | "required"
  | "optional"
  | "future-day-2"
  | "future-day-3"
  | "day-4-showcase";

export type DifficultyLevel = "Beginner" | "Beginner–Intermediate" | "Intermediate";

export interface PlatformCommand {
  label: string;
  windowsPowershell?: string;
  windowsCmd?: string;
  macLinux?: string;
  command?: string; // Universal command when identical across OSes
  explanation: string;
  expectedOutput?: string;
}

export interface CodeSnippetBlock {
  filename: string;
  language: string;
  badge?: ImplementationBadge;
  description: string;
  code: string;
  keyTakeaways?: string[];
}

export interface AiPromptBlock {
  id: string;
  title: string;
  whenToUse: string;
  prompt: string;
}

export interface StepChecklistItem {
  id: string;
  label: string;
  hint?: string;
}

export interface ApiEndpointRow {
  method: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  path: string;
  authRequired: boolean;
  summary: string;
  requestBody?: string;
  responseExample: string;
  statusCodes: string;
}

export interface CollectionSchemaCard {
  name: string;
  purpose: string;
  ownerField: string;
  sampleDocument: string;
  fieldNotes: string[];
}

export interface ArchitectureNode {
  title: string;
  subtitle: string;
  items: string[];
  tone: "blue" | "green" | "yellow" | "red";
}

export interface TroubleshootingTip {
  symptom: string;
  cause: string;
  fix: string;
  verifyCommand?: string;
}

export interface DocSectionBlock {
  id: string;
  title: string;
  badge?: ImplementationBadge;
  objective?: string;
  explanation: string[];
  bulletPoints?: string[];
  commands?: PlatformCommand[];
  codeBlocks?: CodeSnippetBlock[];
  diagram?: {
    caption: string;
    flowAscii?: string;
    nodes?: ArchitectureNode[];
  };
  apiEndpoints?: ApiEndpointRow[];
  collections?: CollectionSchemaCard[];
  callout?: {
    tone: "info" | "warning" | "success" | "danger";
    title: string;
    body: string;
  };
  testingSteps?: string[];
  aiPrompt?: AiPromptBlock;
  troubleshooting?: TroubleshootingTip[];
}

export interface HandbookModule {
  id: string;
  slug: string;
  navLabel: string;
  sectionNumber?: string;
  group: ModuleGroup;
  dayTag: "Overview" | "Day 1 · BUILD" | "Day 2 · INTELLIGENCE" | "Day 3 · DEPLOY" | "Day 4 · SCALE" | "Support";
  title: string;
  shortExplanation: string;
  estimatedMinutes: number;
  difficulty: DifficultyLevel;
  prerequisites: string[];
  implementationStatus: ImplementationBadge;
  sections: DocSectionBlock[];
  checklist: StepChecklistItem[];
}

export interface TroubleshootingEntry {
  id: string;
  category: "Environment" | "Frontend" | "Backend" | "Database" | "API & CORS" | "Auth" | "Git";
  title: string;
  symptoms: string;
  likelyCause: string;
  steps: string[];
  verificationCommand: string;
}

export interface ResourceLinkItem {
  category: string;
  title: string;
  description: string;
  url: string;
  tag: string;
}

export interface HandbookPayload {
  meta: {
    event: string;
    series: string;
    organiser: string;
    project: string;
    day1Lead: string;
    day1CoLead: string;
    technicalOwnership: string;
    supportingTeams: string;
    audience: string;
  };
  modules: HandbookModule[];
  promptsLibrary: AiPromptBlock[];
  troubleshootingEntries: TroubleshootingEntry[];
  resources: ResourceLinkItem[];
}
