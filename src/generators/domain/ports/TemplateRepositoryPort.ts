/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * Port interface for template repository
 */

import { CodeTemplate } from "../value-objects/CodeTemplate";
import { Language } from "../value-objects/Language";

export interface TemplateRepositoryPort {
  getTemplate(language: string, fileType: string): Promise<CodeTemplate>;
  getTemplatesForLanguage(language: string): Promise<CodeTemplate[]>;
  getAllTemplates(): Promise<CodeTemplate[]>;
  templateExists(language: string, fileType: string): Promise<boolean>;
}
