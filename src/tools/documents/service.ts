import fs from "fs";
import path from "path";
import os from "os";
import { ADR_SECTION_TITLES, ADR_STATUS } from "../../constants.js";
import type { AdrStatus } from "../../constants.js";

interface AdrFrontmatter {
  id: string;
  title: string;
  status: AdrStatus;
  date: string;
  prd: {
    file: string;
    features: { id: string; name: string }[];
  };
  decision_makers: string[];
}

interface AdrDocument {
  frontmatter: AdrFrontmatter;
  sections: Record<string, string>;
  filePath: string;
}

interface PrdFeature {
  id: string;
  name: string;
  hasAdr: boolean;
  adrId?: string;
  adrStatus?: string;
}

export class DocumentService {
  private adrDir: string | null = null;
  private prdPath: string | null = null;
  private prdContent: string | null = null;

  private get outputDir(): string {
    return process.env.ADR_OUTPUT_DIR || process.cwd();
  }

  private expandPath(p: string): string {
    if (p.startsWith("~")) return path.join(os.homedir(), p.slice(1));
    if (path.isAbsolute(p)) return p;
    return path.resolve(this.outputDir, p);
  }

  // --- PRD Loading ---

  loadPrd(prdPath: string): string {
    const filepath = this.expandPath(prdPath);
    if (!fs.existsSync(filepath)) return `PRD file not found: ${filepath}`;

    this.prdContent = fs.readFileSync(filepath, "utf-8");
    this.prdPath = filepath;

    // Default ADR dir to docs/adr relative to PRD location
    const prdDir = path.dirname(filepath);
    const projectRoot = prdDir.endsWith(path.join("docs", "prd"))
      ? path.resolve(prdDir, "../..")
      : prdDir;
    this.adrDir = path.join(projectRoot, "docs", "adr");

    const features = this.extractFeatures();
    const featureCount = features.length;

    return `PRD loaded: ${filepath}
ADR directory: ${this.adrDir}
Features found: ${featureCount}

${features.map((f) => `- ${f.id}: ${f.name}`).join("\n")}

---
Next: Call \`list_prd_features()\` to see which features need ADRs, or \`init_adr(feature_id)\` to start writing.`;
  }

  private extractFeatures(): { id: string; name: string }[] {
    if (!this.prdContent) return [];

    const features: { id: string; name: string }[] = [];

    // Match patterns like "### 7.1. Feature Name" or "### F1 Feature Name" or "### 7.x. Feature Name"
    // Also match "## F-001 Feature Name" style
    const patterns = [
      /^###?\s+(?:7\.)?(\d+)\.?\s+(.+?)(?:\s*v\d+)?$/gm,
      /^###?\s+(F-?\d+)\s+(.+?)(?:\s*v\d+)?$/gm,
    ];

    for (const re of patterns) {
      let m: RegExpExecArray | null;
      while ((m = re.exec(this.prdContent)) !== null) {
        const rawId = m[1].trim();
        const name = m[2].trim();
        // Normalize to F-xxx format
        const id = rawId.startsWith("F") ? rawId : `F-${rawId.padStart(3, "0")}`;
        if (!features.some((f) => f.id === id)) {
          features.push({ id, name });
        }
      }
    }

    return features;
  }

  // --- ADR Directory ---

  setAdrDir(dirPath: string): string {
    this.adrDir = this.expandPath(dirPath);
    return `ADR directory set to: ${this.adrDir}`;
  }

  private ensureAdrDir(): string | null {
    if (!this.adrDir) return "No ADR directory set. Call load_prd() or set_adr_dir() first.";
    fs.mkdirSync(this.adrDir, { recursive: true });
    return null;
  }

  // --- Feature / ADR Status ---

  listPrdFeatures(): string {
    if (!this.prdContent) return "No PRD loaded. Call load_prd() first.";

    const features = this.extractFeatures();
    if (features.length === 0) {
      return "No features found in PRD. Expected Section 7 with feature headings like '### 7.1. Feature Name' or '### F-001 Feature Name'.";
    }

    const adrs = this.loadAllAdrs();
    const result: PrdFeature[] = features.map((f) => {
      const adr = adrs.find((a) =>
        a.frontmatter.prd.features.some((af) => af.id === f.id)
      );
      return {
        ...f,
        hasAdr: !!adr,
        adrId: adr?.frontmatter.id,
        adrStatus: adr?.frontmatter.status,
      };
    });

    const lines = ["# PRD Features - ADR Status\n"];
    for (const f of result) {
      if (f.hasAdr) {
        const statusIcon = f.adrStatus === "accepted" ? "[accepted]" : `[${f.adrStatus}]`;
        lines.push(`- [v] ${f.id}: ${f.name} -> ${f.adrId} ${statusIcon}`);
      } else {
        lines.push(`- [ ] ${f.id}: ${f.name} -> No ADR`);
      }
    }

    const pending = result.filter((f) => !f.hasAdr);
    if (pending.length > 0) {
      lines.push(`\n---\n${pending.length} feature(s) without ADR. Call \`init_adr(feature_id)\` to create one.`);
    } else {
      const notAccepted = result.filter((f) => f.adrStatus !== "accepted");
      if (notAccepted.length > 0) {
        lines.push(`\n---\nAll features have ADRs, but ${notAccepted.length} are not yet accepted.`);
      } else {
        lines.push("\n---\nAll features have accepted ADRs. Ready to implement.");
      }
    }

    return lines.join("\n");
  }

  checkImplementationReady(featureId: string): string {
    if (!this.prdContent) return "No PRD loaded. Call load_prd() first.";

    const features = this.extractFeatures();
    const feature = features.find((f) => f.id === featureId);
    if (!feature) return `Feature ${featureId} not found in PRD.`;

    const adrs = this.loadAllAdrs();
    const adr = adrs.find((a) =>
      a.frontmatter.prd.features.some((af) => af.id === featureId)
    );

    if (!adr) {
      return `BLOCKED: Feature ${featureId} (${feature.name}) has no ADR.
You MUST create an ADR before implementing this feature.
Call \`init_adr("${featureId}")\` to start.`;
    }

    if (adr.frontmatter.status !== "accepted") {
      return `BLOCKED: ADR ${adr.frontmatter.id} for feature ${featureId} (${feature.name}) has status "${adr.frontmatter.status}".
The ADR must be "accepted" before implementation can begin.
Call \`read_adr("${adr.frontmatter.id}")\` to review it.`;
    }

    return `READY: Feature ${featureId} (${feature.name}) has an accepted ADR (${adr.frontmatter.id}).
Implementation can proceed.

ADR Summary:
- Title: ${adr.frontmatter.title}
- Decision: ${adr.sections["decision_outcome"] || "See ADR"}
- Key consequences: ${adr.sections["consequences"] || "See ADR"}`;
  }

  // --- ADR CRUD ---

  initAdr(featureId: string, title?: string): string {
    if (!this.prdContent) return "No PRD loaded. Call load_prd() first.";

    const err = this.ensureAdrDir();
    if (err) return err;

    const features = this.extractFeatures();
    const feature = features.find((f) => f.id === featureId);
    if (!feature) return `Feature ${featureId} not found in PRD.`;

    // Check if ADR already exists
    const existing = this.loadAllAdrs().find((a) =>
      a.frontmatter.prd.features.some((af) => af.id === featureId)
    );
    if (existing) {
      return `ADR already exists for feature ${featureId}: ${existing.frontmatter.id} (${existing.filePath})
Call \`read_adr("${existing.frontmatter.id}")\` to view it.`;
    }

    // Generate ADR ID
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const slug = (title || feature.name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const adrId = `ADR-${date}-${slug}`;
    const filename = `${adrId}.md`;
    const filepath = path.join(this.adrDir!, filename);

    const adrTitle = title || `Decision for ${feature.name}`;
    const content = this.buildAdrMarkdown({
      id: adrId,
      title: adrTitle,
      status: ADR_STATUS.PROPOSED,
      date: new Date().toISOString().slice(0, 10),
      prd: {
        file: this.prdPath || "",
        features: [{ id: feature.id, name: feature.name }],
      },
      decision_makers: [],
    }, {});

    fs.writeFileSync(filepath, content, "utf-8");

    return `Created ADR: ${filepath}
- ID: ${adrId}
- Feature: ${featureId} (${feature.name})
- Status: proposed

---
Next: Call \`get_adr_section_guide("context")\` to start writing the Context section.
The conversation will guide you through each section interactively.`;
  }

  saveAdrSection(adrId: string, section: string, content: string): string {
    if (!(section in ADR_SECTION_TITLES)) {
      return `Unknown section: ${section}. Valid: ${Object.keys(ADR_SECTION_TITLES).join(", ")}`;
    }

    const adr = this.loadAdr(adrId);
    if (!adr) return `ADR not found: ${adrId}`;

    adr.sections[section] = content;
    fs.writeFileSync(adr.filePath, this.buildAdrMarkdown(adr.frontmatter, adr.sections), "utf-8");

    const sectionTitle = ADR_SECTION_TITLES[section];
    return `Saved "${sectionTitle}" for ${adrId}.

---
### ${sectionTitle}

${content}
---`;
  }

  readAdr(adrId: string): string {
    const adr = this.loadAdr(adrId);
    if (!adr) return `ADR not found: ${adrId}`;

    return this.buildAdrMarkdown(adr.frontmatter, adr.sections);
  }

  updateAdrStatus(adrId: string, status: string): string {
    const validStatuses = Object.values(ADR_STATUS);
    if (!validStatuses.includes(status as AdrStatus)) {
      return `Invalid status: ${status}. Valid: ${validStatuses.join(", ")}`;
    }

    const adr = this.loadAdr(adrId);
    if (!adr) return `ADR not found: ${adrId}`;

    // Validate that all sections are filled before accepting
    if (status === "accepted") {
      const missing = Object.keys(ADR_SECTION_TITLES).filter(
        (s) => !adr.sections[s] || adr.sections[s].startsWith("{")
      );
      if (missing.length > 0) {
        return `Cannot accept ADR ${adrId}. The following sections are incomplete: ${missing.map((s) => ADR_SECTION_TITLES[s]).join(", ")}`;
      }
    }

    adr.frontmatter.status = status as AdrStatus;
    fs.writeFileSync(adr.filePath, this.buildAdrMarkdown(adr.frontmatter, adr.sections), "utf-8");

    return `Updated ${adrId} status to "${status}".`;
  }

  listAdrs(): string {
    const err = this.ensureAdrDir();
    if (err) return err;

    const adrs = this.loadAllAdrs();
    if (adrs.length === 0) return "No ADRs found. Call `init_adr(feature_id)` to create one.";

    const lines = ["# ADR List\n"];
    for (const adr of adrs) {
      const features = adr.frontmatter.prd.features.map((f) => f.id).join(", ");
      lines.push(`- **${adr.frontmatter.id}**: ${adr.frontmatter.title} [${adr.frontmatter.status}] (features: ${features})`);
    }
    return lines.join("\n");
  }

  // --- Internal Helpers ---

  private loadAdr(adrId: string): AdrDocument | null {
    if (!this.adrDir) return null;
    if (!fs.existsSync(this.adrDir)) return null;

    const files = fs.readdirSync(this.adrDir).filter((f) => f.endsWith(".md") && f !== "index.md");
    for (const file of files) {
      const filepath = path.join(this.adrDir, file);
      const content = fs.readFileSync(filepath, "utf-8");
      const parsed = this.parseAdr(content, filepath);
      if (parsed && parsed.frontmatter.id === adrId) return parsed;
    }
    return null;
  }

  private loadAllAdrs(): AdrDocument[] {
    if (!this.adrDir || !fs.existsSync(this.adrDir)) return [];

    return fs
      .readdirSync(this.adrDir)
      .filter((f) => f.endsWith(".md") && f !== "index.md")
      .map((f) => {
        const filepath = path.join(this.adrDir!, f);
        return this.parseAdr(fs.readFileSync(filepath, "utf-8"), filepath);
      })
      .filter((a): a is AdrDocument => a !== null);
  }

  private parseAdr(content: string, filePath: string): AdrDocument | null {
    const fmMatch = content.match(/^---\n([\s\S]*?)\n---/);
    if (!fmMatch) return null;

    const fm = this.parseFrontmatter(fmMatch[1]);
    if (!fm) return null;

    const body = content.slice(fmMatch[0].length).trim();
    const sections = this.parseSections(body);

    return { frontmatter: fm, sections, filePath };
  }

  private parseFrontmatter(raw: string): AdrFrontmatter | null {
    const get = (key: string): string => {
      const m = raw.match(new RegExp(`^${key}:\\s*"?([^"\\n]*)"?`, "m"));
      return m ? m[1].trim() : "";
    };

    const id = get("id");
    if (!id) return null;

    // Parse features list
    const features: { id: string; name: string }[] = [];
    const featuresBlock = raw.match(/features:\n((?:\s+-[\s\S]*?)*)(?=\n\w|$)/);
    if (featuresBlock) {
      const featureRe = /id:\s*"?([^"\n]*)"?\s*\n\s*name:\s*"?([^"\n]*)"?/g;
      let fm: RegExpExecArray | null;
      while ((fm = featureRe.exec(featuresBlock[1])) !== null) {
        features.push({ id: fm[1].trim(), name: fm[2].trim() });
      }
    }

    // Parse decision_makers
    const dmBlock = raw.match(/decision_makers:\s*\[(.*?)\]/);
    const decision_makers = dmBlock
      ? dmBlock[1].split(",").map((s) => s.trim().replace(/"/g, "")).filter(Boolean)
      : [];

    return {
      id,
      title: get("title"),
      status: (get("status") || "proposed") as AdrStatus,
      date: get("date"),
      prd: {
        file: get("file") || (() => {
          const m = raw.match(/file:\s*"?([^"\n]*)"?/m);
          return m ? m[1].trim() : "";
        })(),
        features,
      },
      decision_makers,
    };
  }

  private parseSections(body: string): Record<string, string> {
    const sections: Record<string, string> = {};
    const sectionMap: Record<string, string> = {};
    for (const [key, title] of Object.entries(ADR_SECTION_TITLES)) {
      sectionMap[title.toLowerCase()] = key;
    }

    // Split by ## headings
    const parts = body.split(/^## /m).filter(Boolean);
    for (const part of parts) {
      const firstLine = part.split("\n")[0].trim();
      // Skip the title heading (# ...)
      if (firstLine.startsWith("#")) continue;

      const heading = firstLine.toLowerCase();
      for (const [title, key] of Object.entries(sectionMap)) {
        if (heading === title || heading.startsWith(title)) {
          sections[key] = part
            .split("\n")
            .slice(1)
            .join("\n")
            .trim();
          break;
        }
      }
    }

    return sections;
  }

  private buildAdrMarkdown(fm: AdrFrontmatter, sections: Record<string, string>): string {
    const featuresYaml = fm.prd.features
      .map((f) => `    - id: "${f.id}"\n      name: "${f.name}"`)
      .join("\n");

    const dmYaml = fm.decision_makers.length > 0
      ? `[${fm.decision_makers.map((d) => `"${d}"`).join(", ")}]`
      : "[]";

    const lines = [
      "---",
      `id: "${fm.id}"`,
      `title: "${fm.title}"`,
      `status: ${fm.status}`,
      `date: "${fm.date}"`,
      `prd:`,
      `  file: "${fm.prd.file}"`,
      `  features:`,
      featuresYaml,
      `decision_makers: ${dmYaml}`,
      "---",
      "",
      `# ${fm.title}`,
      "",
    ];

    for (const [key, title] of Object.entries(ADR_SECTION_TITLES)) {
      lines.push(`## ${title}`);
      lines.push("");
      lines.push(sections[key] || `{${title} - not yet written}`);
      lines.push("");
    }

    return lines.join("\n");
  }
}
