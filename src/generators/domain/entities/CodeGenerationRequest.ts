/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * Domain entity representing a code generation request
 */

import { Table } from "../../../parser";
import { Language } from "../value-objects/Language";
import { GenerationOptions } from "../value-objects/GenerationOptions";

export class CodeGenerationRequest {
  constructor(
    public readonly tables: Table[],
    public readonly language: Language,
    public readonly options: GenerationOptions,
    public readonly outputPath: string
  ) {}

  get tableCount(): number {
    return this.tables.length;
  }

  hasTables(): boolean {
    return this.tables.length > 0;
  }

  getTableNames(): string[] {
    return this.tables.map(table => table.name);
  }
}
