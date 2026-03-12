#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { TemplateService } from "./tools/templates/service.js";
import { TemplateController } from "./tools/templates/controller.js";
import { DocumentService } from "./tools/documents/service.js";
import { DocumentController } from "./tools/documents/controller.js";

const server = new McpServer(
  { name: "adr-writer", version: "0.1.0" },
  {
    instructions: `You are an architecture decision facilitator helping users create ADRs (Architecture Decision Records).

<PHILOSOPHY>
- ADR captures WHY a decision was made, not HOW it is implemented.
- Code is the ultimate truth for implementation details. ADR records what code cannot tell: reasoning, trade-offs, rejected alternatives, and invariants.
- Task decomposition and implementation are the responsibility of the coding agent (Claude Code, Cursor, etc.), not ADR.
- ADR should minimize document-sync overhead: write once at decision time, update only when the decision itself changes.
</PHILOSOPHY>

<WORKFLOW>
1. get_adr_overview() - MUST call first to understand the ADR process
2. (Optional) load_prd(prd_path) - Load PRD if available, for traceability
3. For each architectural decision needed:
   a. init_adr({ title }) - Create ADR scaffold (optionally link to PRD feature)
   b. For each section (context, decision_drivers, considered_options, decision_outcome, consequences, confirmation):
      - get_adr_section_guide(section) - Get the conversation guide
      - Ask focused questions interactively
      - save_adr_section(adr_id, section, content) after user confirmation
   c. update_adr_status(adr_id, "accepted") after review
</WORKFLOW>

<RULES>
- NEVER skip the interactive Q&A process for ADR sections
- NEVER auto-generate entire ADR content without user confirmation
- ALWAYS require at least 2 considered options
- Focus on decisions, trade-offs, and invariants — NOT implementation details
- PRD linkage is optional but recommended for traceability
</RULES>`,
  }
);

const tc = new TemplateController(new TemplateService());
const dc = new DocumentController(new DocumentService());

// --- Template tools ---

server.tool(
  "get_adr_overview",
  "Get the ADR workflow overview and conversation guide. MUST call first.",
  {},
  () => ({
    content: [{ type: "text", text: tc.getOverview() }],
  })
);

server.tool(
  "get_adr_template",
  "Get the ADR markdown template (MADR-based).",
  {},
  () => ({
    content: [{ type: "text", text: tc.getTemplate() }],
  })
);

server.tool(
  "get_adr_section_guide",
  "Get the conversation guide for writing a specific ADR section. Call this before starting each section.",
  {
    section: z
      .enum([
        "context",
        "decision_drivers",
        "considered_options",
        "decision_outcome",
        "consequences",
        "confirmation",
      ])
      .describe("ADR section name"),
  },
  ({ section }) => ({
    content: [{ type: "text", text: tc.getSectionGuide(section) }],
  })
);

server.tool(
  "list_adr_sections",
  "List all ADR sections with their titles.",
  {},
  () => ({
    content: [{ type: "text", text: JSON.stringify(tc.listSections()) }],
  })
);

// --- PRD tools (optional) ---

server.tool(
  "load_prd",
  `Load a PRD markdown file to extract features for ADR traceability.
Optional: ADRs can be created without a PRD.`,
  {
    prd_path: z.string().describe("Path to the PRD markdown file"),
  },
  ({ prd_path }) => ({
    content: [{ type: "text", text: dc.loadPrd(prd_path) }],
  })
);

server.tool(
  "list_prd_features",
  `List all features from the loaded PRD and their ADR status.
Requires load_prd() to be called first.`,
  {},
  () => ({
    content: [{ type: "text", text: dc.listPrdFeatures() }],
  })
);

// --- ADR CRUD tools ---

server.tool(
  "init_adr",
  `Initialize a new ADR. Can optionally link to a PRD feature for traceability.`,
  {
    title: z.string().describe("ADR title describing the decision"),
    feature_id: z
      .string()
      .optional()
      .describe('Optional: Feature ID from the PRD (e.g., "F-001") for traceability'),
  },
  ({ title, feature_id }) => ({
    content: [{ type: "text", text: dc.initAdr(title, feature_id) }],
  })
);

server.tool(
  "save_adr_section",
  `Save content to a specific ADR section.
BEFORE CALLING THIS TOOL:
1. Show the completed content to the user first
2. Ask for confirmation
3. Only call this after explicit "yes"`,
  {
    adr_id: z.string().describe("ADR ID (e.g., ADR-20260311-feature-name)"),
    section: z
      .enum([
        "context",
        "decision_drivers",
        "considered_options",
        "decision_outcome",
        "consequences",
        "confirmation",
      ])
      .describe("Section to save"),
    content: z.string().describe("Markdown content for the section"),
  },
  ({ adr_id, section, content }) => ({
    content: [{ type: "text", text: dc.saveAdrSection(adr_id, section, content) }],
  })
);

server.tool(
  "read_adr",
  "Read the full content of an ADR.",
  {
    adr_id: z.string().describe("ADR ID"),
  },
  ({ adr_id }) => ({
    content: [{ type: "text", text: dc.readAdr(adr_id) }],
  })
);

server.tool(
  "update_adr_status",
  `Update the status of an ADR (proposed, accepted, rejected, deprecated, superseded).
"accepted" requires all sections to be completed.`,
  {
    adr_id: z.string().describe("ADR ID"),
    status: z
      .enum(["proposed", "accepted", "rejected", "deprecated", "superseded"])
      .describe("New status"),
  },
  ({ adr_id, status }) => ({
    content: [{ type: "text", text: dc.updateAdrStatus(adr_id, status) }],
  })
);

server.tool(
  "list_adrs",
  "List all ADRs in the ADR directory with their status and linked features.",
  {},
  () => ({
    content: [{ type: "text", text: dc.listAdrs() }],
  })
);

server.tool(
  "set_adr_dir",
  "Override the ADR output directory (default: docs/adr relative to current working directory).",
  {
    dir_path: z.string().describe("Path to the ADR directory"),
  },
  ({ dir_path }) => ({
    content: [{ type: "text", text: dc.setAdrDir(dir_path) }],
  })
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch(console.error);
