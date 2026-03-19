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
  prd?: {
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

  // --- PRD Loading (optional) ---

  loadPrd(prdPath: string): string {
    const filepath = this.expandPath(prdPath);
    if (!fs.existsSync(filepath)) return `PRD file not found: ${filepath}`;

    this.prdContent = fs.readFileSync(filepath, "utf-8");
    this.prdPath = filepath;

    // Default ADR dir to docs/adr relative to PRD location
    if (!this.adrDir) {
      const prdDir = path.dirname(filepath);
      const projectRoot = prdDir.endsWith(path.join("docs", "prd"))
        ? path.resolve(prdDir, "../..")
        : prdDir;
      this.adrDir = path.join(projectRoot, "docs", "adr");
    }

    const features = this.extractFeatures();
    const featureCount = features.length;

    return `PRD loaded: ${filepath}
ADR directory: ${this.adrDir}
Features found: ${featureCount}

${features.map((f) => `- ${f.id}: ${f.name}`).join("\n")}

---
Next: Call \`list_prd_features()\` to see which features need ADRs, or \`init_adr({ title })\` to start writing.`;
  }

  private extractFeatures(): { id: string; name: string }[] {
    if (!this.prdContent) return [];

    const features: { id: string; name: string }[] = [];

    const patterns = [
      /^###?\s+(?:7\.)?(\d+)\.?\s+(.+?)(?:\s*v\d+)?$/gm,
      /^###?\s+(F-?\d+)\s+(.+?)(?:\s*v\d+)?$/gm,
    ];

    for (const re of patterns) {
      let m: RegExpExecArray | null;
      while ((m = re.exec(this.prdContent)) !== null) {
        const rawId = m[1].trim();
        const name = m[2].trim();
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

  private getAdrDir(): string {
    if (!this.adrDir) {
      this.adrDir = path.join(this.outputDir, "docs", "adr");
    }
    return this.adrDir;
  }

  private ensureAdrDir(): void {
    fs.mkdirSync(this.getAdrDir(), { recursive: true });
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
      const adr = adrs.find((a) => a.frontmatter.prd?.features.some((af) => af.id === f.id));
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
      lines.push(
        `\n---\n${pending.length} feature(s) without ADR. Not all features require an ADR — only create one when an architectural decision is needed.`,
      );
    } else {
      const notAccepted = result.filter((f) => f.adrStatus !== "accepted");
      if (notAccepted.length > 0) {
        lines.push(
          `\n---\nAll features have ADRs, but ${notAccepted.length} are not yet accepted.`,
        );
      } else {
        lines.push("\n---\nAll features have accepted ADRs.");
      }
    }

    return lines.join("\n");
  }

  // --- ADR CRUD ---

  initAdr(title: string, featureId?: string): string {
    this.ensureAdrDir();

    // If feature_id provided, resolve from PRD
    let feature: { id: string; name: string } | undefined;
    if (featureId) {
      if (!this.prdContent) {
        return `Feature ID "${featureId}" provided but no PRD loaded. Call load_prd() first, or omit feature_id to create a standalone ADR.`;
      }
      const features = this.extractFeatures();
      feature = features.find((f) => f.id === featureId);
      if (!feature) return `Feature ${featureId} not found in PRD.`;

      // Check if ADR already exists for this feature
      const existing = this.loadAllAdrs().find((a) =>
        a.frontmatter.prd?.features.some((af) => af.id === featureId),
      );
      if (existing) {
        return `ADR already exists for feature ${featureId}: ${existing.frontmatter.id} (${existing.filePath})
Call \`read_adr("${existing.frontmatter.id}")\` to view it.`;
      }
    }

    // Generate ADR ID
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const adrId = `ADR-${date}-${slug}`;
    const filename = `${adrId}.md`;
    const filepath = path.join(this.getAdrDir(), filename);

    const frontmatter: AdrFrontmatter = {
      id: adrId,
      title,
      status: ADR_STATUS.PROPOSED,
      date: new Date().toISOString().slice(0, 10),
      decision_makers: [],
    };

    // Add PRD link only if feature provided
    if (feature) {
      frontmatter.prd = {
        file: this.prdPath || "",
        features: [{ id: feature.id, name: feature.name }],
      };
    }

    const content = this.buildAdrMarkdown(frontmatter, {});
    fs.writeFileSync(filepath, content, "utf-8");

    const featureInfo = feature ? `\n- Feature: ${feature.id} (${feature.name})` : "";

    return `Created ADR: ${filepath}
- ID: ${adrId}
- Title: ${title}${featureInfo}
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
        (s) => !adr.sections[s] || adr.sections[s].startsWith("{"),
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
    this.ensureAdrDir();

    const adrs = this.loadAllAdrs();
    if (adrs.length === 0) return "No ADRs found. Call `init_adr({ title })` to create one.";

    const lines = ["# ADR List\n"];
    for (const adr of adrs) {
      const features = adr.frontmatter.prd?.features.map((f) => f.id).join(", ");
      const featureInfo = features ? ` (features: ${features})` : "";
      lines.push(
        `- **${adr.frontmatter.id}**: ${adr.frontmatter.title} [${adr.frontmatter.status}]${featureInfo}`,
      );
    }
    return lines.join("\n");
  }

  // --- Internal Helpers ---

  private loadAdr(adrId: string): AdrDocument | null {
    const dir = this.getAdrDir();
    if (!fs.existsSync(dir)) return null;

    const files = fs.readdirSync(dir).filter((f) => f.endsWith(".md") && f !== "index.md");
    for (const file of files) {
      const filepath = path.join(dir, file);
      const content = fs.readFileSync(filepath, "utf-8");
      const parsed = this.parseAdr(content, filepath);
      if (parsed && parsed.frontmatter.id === adrId) return parsed;
    }
    return null;
  }

  private loadAllAdrs(): AdrDocument[] {
    const dir = this.getAdrDir();
    if (!fs.existsSync(dir)) return [];

    return fs
      .readdirSync(dir)
      .filter((f) => f.endsWith(".md") && f !== "index.md")
      .map((f) => {
        const filepath = path.join(dir, f);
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

    // Parse features list (optional)
    let prd: AdrFrontmatter["prd"];
    const featuresBlock = raw.match(/features:\n((?:\s+-[\s\S]*?)*)(?=\n\w|$)/);
    if (featuresBlock) {
      const features: { id: string; name: string }[] = [];
      const featureRe = /id:\s*"?([^"\n]*)"?\s*\n\s*name:\s*"?([^"\n]*)"?/g;
      let fm: RegExpExecArray | null;
      while ((fm = featureRe.exec(featuresBlock[1])) !== null) {
        features.push({ id: fm[1].trim(), name: fm[2].trim() });
      }
      const prdFile =
        get("file") ||
        (() => {
          const m = raw.match(/file:\s*"?([^"\n]*)"?/m);
          return m ? m[1].trim() : "";
        })();
      if (features.length > 0 || prdFile) {
        prd = { file: prdFile, features };
      }
    }

    // Parse decision_makers
    const dmBlock = raw.match(/decision_makers:\s*\[(.*?)\]/);
    const decision_makers = dmBlock
      ? dmBlock[1]
          .split(",")
          .map((s) => s.trim().replace(/"/g, ""))
          .filter(Boolean)
      : [];

    return {
      id,
      title: get("title"),
      status: (get("status") || "proposed") as AdrStatus,
      date: get("date"),
      prd,
      decision_makers,
    };
  }

  private parseSections(body: string): Record<string, string> {
    const sections: Record<string, string> = {};
    const sectionMap: Record<string, string> = {};
    for (const [key, title] of Object.entries(ADR_SECTION_TITLES)) {
      sectionMap[title.toLowerCase()] = key;
    }

    const parts = body.split(/^## /m).filter(Boolean);
    for (const part of parts) {
      const firstLine = part.split("\n")[0].trim();
      if (firstLine.startsWith("#")) continue;

      const heading = firstLine.toLowerCase();
      for (const [title, key] of Object.entries(sectionMap)) {
        if (heading === title || heading.startsWith(title)) {
          sections[key] = part.split("\n").slice(1).join("\n").trim();
          break;
        }
      }
    }

    return sections;
  }

  private buildAdrMarkdown(fm: AdrFrontmatter, sections: Record<string, string>): string {
    const dmYaml =
      fm.decision_makers.length > 0
        ? `[${fm.decision_makers.map((d) => `"${d}"`).join(", ")}]`
        : "[]";

    const lines = [
      "---",
      `id: "${fm.id}"`,
      `title: "${fm.title}"`,
      `status: ${fm.status}`,
      `date: "${fm.date}"`,
    ];

    // Only include PRD block if present
    if (fm.prd) {
      const featuresYaml = fm.prd.features
        .map((f) => `    - id: "${f.id}"\n      name: "${f.name}"`)
        .join("\n");
      lines.push(`prd:`);
      lines.push(`  file: "${fm.prd.file}"`);
      lines.push(`  features:`);
      lines.push(featuresYaml);
    }

    lines.push(`decision_makers: ${dmYaml}`);
    lines.push("---");
    lines.push("");
    lines.push(`# ${fm.title}`);
    lines.push("");

    for (const [key, title] of Object.entries(ADR_SECTION_TITLES)) {
      lines.push(`## ${title}`);
      lines.push("");
      lines.push(sections[key] || `{${title} - not yet written}`);
      lines.push("");
    }

    return lines.join("\n");
  }
}
