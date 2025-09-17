/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * Port interface for code generation
 */

import { CodeGenerationRequest } from "../entities/CodeGenerationRequest";
import { GeneratedFile } from "../entities/GeneratedFile";
import { Language } from "../value-objects/Language";

export interface CodeGeneratorPort {
  generateCode(request: CodeGenerationRequest, language: Language): Promise<GeneratedFile[]>;
  supportsLanguage(language: Language): boolean;
  getSupportedFileTypes(language: Language): string[];
}
