import { TemplateService } from "./service.js";

export class TemplateController {
  constructor(private service: TemplateService) {}

  getOverview(): string {
    return this.service.getOverview();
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
