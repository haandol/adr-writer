import fs from "fs";
import path from "path";
import { TEMPLATES_DIR, GUIDES_DIR, ADR_SECTION_TITLES } from "../../constants.js";

export class TemplateService {
  getOverview(): string {
    return fs.readFileSync(path.join(TEMPLATES_DIR, "overview.md"), "utf-8");
  }

  getTemplate(): string {
    return fs.readFileSync(path.join(TEMPLATES_DIR, "adr-template.md"), "utf-8");
  }

  getSectionGuide(section: string): string {
    if (!(section in ADR_SECTION_TITLES)) {
      return `Unknown section: ${section}. Valid sections: ${Object.keys(ADR_SECTION_TITLES).join(", ")}`;
    }
    const guidePath = path.join(GUIDES_DIR, `${section}.md`);
    if (!fs.existsSync(guidePath)) return `Guide for "${section}" not found.`;
    return fs.readFileSync(guidePath, "utf-8");
  }

  listSections(): { id: string; title: string }[] {
    return Object.entries(ADR_SECTION_TITLES).map(([id, title]) => ({ id, title }));
  }
}
