import { day1Part1Modules } from "./day1-part1";
import { day1Part2Modules } from "./day1-part2";
import { day1Part3Modules } from "./day1-part3";
import {
  aiPromptsLibrary,
  troubleshootingEntries,
  upcomingModules,
  workshopMeta,
  workshopResources,
} from "./upcoming-and-support";
import type { HandbookPayload } from "./types";

/**
 * Server-side assembly of the complete Zero to Hero Participant Handbook.
 * Never imported by unauthenticated routes or access-gate components.
 */
export function getHandbookPayload(): HandbookPayload {
  return {
    meta: workshopMeta,
    modules: [
      ...day1Part1Modules,
      ...day1Part2Modules,
      ...day1Part3Modules,
      ...upcomingModules,
    ],
    promptsLibrary: aiPromptsLibrary,
    troubleshootingEntries,
    resources: workshopResources,
  };
}
