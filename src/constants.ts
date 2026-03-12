import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const TEMPLATES_DIR = path.join(__dirname, "templates");
export const GUIDES_DIR = path.join(__dirname, "guides");

export const ADR_STATUS = {
  PROPOSED: "proposed",
  ACCEPTED: "accepted",
  REJECTED: "rejected",
  DEPRECATED: "deprecated",
  SUPERSEDED: "superseded",
} as const;

export type AdrStatus = (typeof ADR_STATUS)[keyof typeof ADR_STATUS];

export const ADR_SECTIONS = {
  CONTEXT: "context",
  DECISION_DRIVERS: "decision_drivers",
  CONSIDERED_OPTIONS: "considered_options",
  DECISION_OUTCOME: "decision_outcome",
  CONSEQUENCES: "consequences",
  CONFIRMATION: "confirmation",
} as const;

export const ADR_SECTION_TITLES: Record<string, string> = {
  context: "Context and Problem Statement",
  decision_drivers: "Decision Drivers",
  considered_options: "Considered Options",
  decision_outcome: "Decision Outcome",
  consequences: "Consequences",
  confirmation: "Confirmation",
};
