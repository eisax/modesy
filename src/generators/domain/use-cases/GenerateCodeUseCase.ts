/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * Use case for generating code from SQL tables
 */

import { Table } from "../../../parser";
import { CodeGenerationRequest } from "../entities/CodeGenerationRequest";
import { GeneratedFile } from "../entities/GeneratedFile";
import { Language } from "../value-objects/Language";
import { GenerationOptions } from "../value-objects/GenerationOptions";
import { CodeGeneratorPort } from "../ports/CodeGeneratorPort";
import { FileWriterPort } from "../ports/FileWriterPort";

export class GenerateCodeUseCase {
  constructor(
    private readonly codeGenerator: CodeGeneratorPort,
    private readonly fileWriter: FileWriterPort
  ) {}

  async execute(
    tables: Table[],
    language: Language,
    options: GenerationOptions,
    outputPath: string
  ): Promise<GeneratedFile[]> {
    const request = new CodeGenerationRequest(tables, language, options, outputPath);
    
    if (!request.hasTables()) {
      throw new Error('No tables provided for code generation');
    }

    const generatedFiles: GeneratedFile[] = [];

    if (language.isAllLanguages()) {
      // Generate for all supported languages
      for (const lang of language.getSupportedLanguages()) {
        const langObj = new Language(lang);
        const files = await this.codeGenerator.generateCode(request, langObj);
        generatedFiles.push(...files);
      }
    } else {
      // Generate for specific language
      const files = await this.codeGenerator.generateCode(request, language);
      generatedFiles.push(...files);
    }

    // Write files to disk
    await this.fileWriter.writeFiles(generatedFiles, outputPath);

    return generatedFiles;
  }
}
