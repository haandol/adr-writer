import { TemplateService } from "./service.js";

export class TemplateController {
  constructor(private service: TemplateService) {}

  getOverview(): string {
    return (
      this.service.getOverview() +
      `

---
## Next Step

**REQUIRED**: Call \`load_prd(prd_path)\` to import a PRD, then \`list_prd_features()\` to see features that need ADRs.
Do NOT write any ADR without first understanding the PRD context.`
    );
  }

  getTemplate(): string {
    return this.service.getTemplate();
  }

  getSectionGuide(section: string): string {
    return this.service.getSectionGuide(section);
  }

  listSections(): { id: string; title: string }[] {
    return this.service.listSections();
  }
}
