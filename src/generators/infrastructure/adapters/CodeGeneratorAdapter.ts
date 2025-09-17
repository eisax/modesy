/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * Infrastructure adapter for code generation
 */

import { CodeGeneratorPort } from '../../domain/ports/CodeGeneratorPort';
import { CodeGenerationRequest } from '../../domain/entities/CodeGenerationRequest';
import { GeneratedFile, FileType } from '../../domain/entities/GeneratedFile';
import { Language } from '../../domain/value-objects/Language';
import { TemplateRepositoryPort } from '../../domain/ports/TemplateRepositoryPort';

export class CodeGeneratorAdapter implements CodeGeneratorPort {
  constructor(private readonly templateRepository: TemplateRepositoryPort) {}

  async generateCode(request: CodeGenerationRequest, language: Language): Promise<GeneratedFile[]> {
    const files: GeneratedFile[] = [];
    const lang = language.getValue();

    for (const table of request.tables) {
      const options = request.options;

      // Generate models
      if (options.includeModels) {
        const modelFile = await this.generateModel(table, lang);
        files.push(modelFile);
      }

      // Generate controllers
      if (options.includeControllers) {
        const controllerFile = await this.generateController(table, lang);
        files.push(controllerFile);
      }

      // Generate repositories
      if (options.includeRepositories) {
        const repositoryFile = await this.generateRepository(table, lang);
        files.push(repositoryFile);
      }

      // Generate views (only for Dart/Flutter)
      if (options.includeViews && lang === 'dart') {
        const viewFile = await this.generateView(table, lang);
        files.push(viewFile);
      }

      // Generate protos
      if (options.includeProtos) {
        const protoFile = await this.generateProto(table, lang);
        files.push(protoFile);
      }

      // Generate seed data
      if (options.includeSeedData) {
        const seedFile = await this.generateSeedData(table, lang);
        files.push(seedFile);
      }
    }

    return files;
  }

  supportsLanguage(language: Language): boolean {
    return Language.isValid(language.getValue());
  }

  getSupportedFileTypes(language: Language): string[] {
    const lang = language.getValue();
    const types = ['model', 'controller', 'repository', 'proto', 'seed_data'];
    
    if (lang === 'dart') {
      types.push('view');
    }
    
    return types;
  }

  private async generateModel(table: any, language: string): Promise<GeneratedFile> {
    const template = await this.templateRepository.getTemplate(language, 'model');
    const content = this.renderModelTemplate(template, table, language);
    const fileName = this.getModelFileName(table.name, language);
    
    return new GeneratedFile(fileName, content, FileType.MODEL, table.name, language);
  }

  private async generateController(table: any, language: string): Promise<GeneratedFile> {
    const template = await this.templateRepository.getTemplate(language, 'controller');
    const content = this.renderControllerTemplate(template, table, language);
    const fileName = this.getControllerFileName(table.name, language);
    
    return new GeneratedFile(fileName, content, FileType.CONTROLLER, table.name, language);
  }

  private async generateRepository(table: any, language: string): Promise<GeneratedFile> {
    const template = await this.templateRepository.getTemplate(language, 'repository');
    const content = this.renderRepositoryTemplate(template, table, language);
    const fileName = this.getRepositoryFileName(table.name, language);
    
    return new GeneratedFile(fileName, content, FileType.REPOSITORY, table.name, language);
  }

  private async generateView(table: any, language: string): Promise<GeneratedFile> {
    const template = await this.templateRepository.getTemplate(language, 'view');
    const content = this.renderViewTemplate(template, table, language);
    const fileName = this.getViewFileName(table.name, language);
    
    return new GeneratedFile(fileName, content, FileType.VIEW, table.name, language);
  }

  private async generateProto(table: any, language: string): Promise<GeneratedFile> {
    const template = await this.templateRepository.getTemplate(language, 'proto');
    const content = this.renderProtoTemplate(template, table, language);
    const fileName = this.getProtoFileName(table.name, language);
    
    return new GeneratedFile(fileName, content, FileType.PROTO, table.name, language);
  }

  private async generateSeedData(table: any, language: string): Promise<GeneratedFile> {
    const template = await this.templateRepository.getTemplate(language, 'seed_data');
    const content = this.renderSeedDataTemplate(template, table, language);
    const fileName = this.getSeedDataFileName(table.name, language);
    
    return new GeneratedFile(fileName, content, FileType.SEED_DATA, table.name, language);
  }

  // Template rendering methods (delegated to specific language generators)
  private renderModelTemplate(template: any, table: any, language: string): string {
    // This will be implemented by specific language generators
    return `// Generated model for ${table.name} in ${language}\n// TODO: Implement specific template`;
  }

  private renderControllerTemplate(template: any, table: any, language: string): string {
    return `// Generated controller for ${table.name} in ${language}\n// TODO: Implement specific template`;
  }

  private renderRepositoryTemplate(template: any, table: any, language: string): string {
    return `// Generated repository for ${table.name} in ${language}\n// TODO: Implement specific template`;
  }

  private renderViewTemplate(template: any, table: any, language: string): string {
    return `// Generated view for ${table.name} in ${language}\n// TODO: Implement specific template`;
  }

  private renderProtoTemplate(template: any, table: any, language: string): string {
    return `// Generated proto for ${table.name} in ${language}\n// TODO: Implement specific template`;
  }

  private renderSeedDataTemplate(template: any, table: any, language: string): string {
    return `// Generated seed data for ${table.name} in ${language}\n// TODO: Implement specific template`;
  }

  // File naming methods
  private getModelFileName(tableName: string, language: string): string {
    const ext = this.getFileExtension(language);
    return `${tableName}_model.${ext}`;
  }

  private getControllerFileName(tableName: string, language: string): string {
    const ext = this.getFileExtension(language);
    return `${tableName}_controller.${ext}`;
  }

  private getRepositoryFileName(tableName: string, language: string): string {
    const ext = this.getFileExtension(language);
    return `${tableName}_repository.${ext}`;
  }

  private getViewFileName(tableName: string, language: string): string {
    const ext = this.getFileExtension(language);
    return `${tableName}_view.${ext}`;
  }

  private getProtoFileName(tableName: string, language: string): string {
    return `${tableName}.proto`;
  }

  private getSeedDataFileName(tableName: string, language: string): string {
    const ext = this.getFileExtension(language);
    return `${tableName}_seed.${ext}`;
  }

  private getFileExtension(language: string): string {
    const extensions: Record<string, string> = {
      'dart': 'dart',
      'typescript': 'ts',
      'javascript': 'js',
      'kotlin': 'kt',
      'swift': 'swift',
      'java': 'java',
      'csharp': 'cs',
      'rust': 'rs',
      'go': 'go',
      'php': 'php',
      'ruby': 'rb',
      'python': 'py'
    };
    
    return extensions[language] || 'txt';
  }
}
