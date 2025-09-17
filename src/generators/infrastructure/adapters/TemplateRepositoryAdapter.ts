/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * Infrastructure adapter for template repository
 */

import { TemplateRepositoryPort } from '../../domain/ports/TemplateRepositoryPort';
import { CodeTemplate } from '../../domain/value-objects/CodeTemplate';
import { Language } from '../../domain/value-objects/Language';

export class TemplateRepositoryAdapter implements TemplateRepositoryPort {
  private templates: Map<string, CodeTemplate> = new Map();

  constructor() {
    this.initializeTemplates();
  }

  async getTemplate(language: string, fileType: string): Promise<CodeTemplate> {
    const key = `${language}_${fileType}`;
    const template = this.templates.get(key);
    
    if (!template) {
      throw new Error(`Template not found for language: ${language}, fileType: ${fileType}`);
    }
    
    return template;
  }

  async getTemplatesForLanguage(language: string): Promise<CodeTemplate[]> {
    const templates: CodeTemplate[] = [];
    
    for (const [key, template] of this.templates) {
      if (key.startsWith(`${language}_`)) {
        templates.push(template);
      }
    }
    
    return templates;
  }

  async getAllTemplates(): Promise<CodeTemplate[]> {
    return Array.from(this.templates.values());
  }

  async templateExists(language: string, fileType: string): Promise<boolean> {
    const key = `${language}_${fileType}`;
    return this.templates.has(key);
  }

  private initializeTemplates(): void {
    // This will be populated by the specific language generators
    // For now, we'll create placeholder templates
    const languages = ['dart', 'typescript', 'javascript', 'kotlin', 'swift', 'java', 'csharp', 'rust', 'go', 'php', 'ruby', 'python'];
    const fileTypes = ['model', 'controller', 'repository', 'view', 'proto', 'seed_data'];

    for (const language of languages) {
      for (const fileType of fileTypes) {
        const key = `${language}_${fileType}`;
        const template = new CodeTemplate(
          `${language}_${fileType}`,
          `// Generated ${fileType} for ${language}\n// TODO: Implement template`,
          language,
          fileType,
          ['tableName', 'className', 'columns']
        );
        this.templates.set(key, template);
      }
    }
  }
}
