import { DocumentService } from "./service.js";

export class DocumentController {
  constructor(private service: DocumentService) {}

  loadPrd(prdPath: string): string {
    return this.service.loadPrd(prdPath);
  }

  setAdrDir(dirPath: string): string {
    return this.service.setAdrDir(dirPath);
  }

  listPrdFeatures(): string {
    return this.service.listPrdFeatures();
  }

  checkImplementationReady(featureId: string): string {
    return this.service.checkImplementationReady(featureId);
  }

  initAdr(featureId: string, title?: string): string {
    return this.service.initAdr(featureId, title);
  }

  saveAdrSection(adrId: string, section: string, content: string): string {
    return this.service.saveAdrSection(adrId, section, content);
  }

  readAdr(adrId: string): string {
    return this.service.readAdr(adrId);
  }

  updateAdrStatus(adrId: string, status: string): string {
    return this.service.updateAdrStatus(adrId, status);
  }

  listAdrs(): string {
    return this.service.listAdrs();
  }
}
