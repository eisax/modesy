/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * Value object representing a programming language
 */

export class Language {
  private static readonly SUPPORTED_LANGUAGES = [
    'dart', 'typescript', 'javascript', 'kotlin', 'swift', 
    'java', 'csharp', 'rust', 'go', 'php', 'ruby', 'python'
  ] as const;

  constructor(private readonly value: string) {
    if (!Language.isValid(value)) {
      throw new Error(`Unsupported language: ${value}`);
    }
  }

  static isValid(language: string): boolean {
    return Language.SUPPORTED_LANGUAGES.includes(language as any) || language === 'all';
  }

  getValue(): string {
    return this.value;
  }

  isAllLanguages(): boolean {
    return this.value === 'all';
  }

  getSupportedLanguages(): readonly string[] {
    return Language.SUPPORTED_LANGUAGES;
  }

  equals(other: Language): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
