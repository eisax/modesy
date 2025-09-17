/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * Application service for code generation orchestration
 */

import { Table } from "../../../parser";
import { GenerateCodeUseCase } from "../../domain/use-cases/GenerateCodeUseCase";
import { Language } from "../../domain/value-objects/Language";
import { GenerationOptions } from "../../domain/value-objects/GenerationOptions";
import { GeneratedFile } from "../../domain/entities/GeneratedFile";

export class CodeGenerationService {
  constructor(private readonly generateCodeUseCase: GenerateCodeUseCase) {}

  async generateCode(
    tables: Table[],
    language: string,
    options: GenerationOptions,
    outputPath: string
  ): Promise<GeneratedFile[]> {
    const lang = new Language(language);
    
    return await this.generateCodeUseCase.execute(tables, lang, options, outputPath);
  }

  async generateForAllLanguages(
    tables: Table[],
    options: GenerationOptions,
    outputPath: string
  ): Promise<GeneratedFile[]> {
    const allLanguages = new Language('all');
    
    return await this.generateCodeUseCase.execute(tables, allLanguages, options, outputPath);
  }

  getSupportedLanguages(): string[] {
    return [...new Language('dart').getSupportedLanguages()];
  }

  validateLanguage(language: string): boolean {
    return Language.isValid(language);
  }
}
