/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * Factory for creating generator instances
 */

import { CodeGeneratorAdapter } from './CodeGeneratorAdapter';
import { FileWriterAdapter } from './FileWriterAdapter';
import { TemplateRepositoryAdapter } from './TemplateRepositoryAdapter';
import { CodeGenerationService } from '../../application/services/CodeGenerationService';
import { GenerateCodeUseCase } from '../../domain/use-cases/GenerateCodeUseCase';

export class GeneratorFactory {
  private static instance: GeneratorFactory;
  private codeGenerationService: CodeGenerationService;

  private constructor() {
    // Initialize dependencies
    const fileWriter = new FileWriterAdapter();
    const templateRepository = new TemplateRepositoryAdapter();
    const codeGenerator = new CodeGeneratorAdapter(templateRepository);
    const generateCodeUseCase = new GenerateCodeUseCase(codeGenerator, fileWriter);
    
    this.codeGenerationService = new CodeGenerationService(generateCodeUseCase);
  }

  static getInstance(): GeneratorFactory {
    if (!GeneratorFactory.instance) {
      GeneratorFactory.instance = new GeneratorFactory();
    }
    return GeneratorFactory.instance;
  }

  getCodeGenerationService(): CodeGenerationService {
    return this.codeGenerationService;
  }
}
