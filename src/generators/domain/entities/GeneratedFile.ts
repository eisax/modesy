/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * Domain entity representing a generated code file
 */

export class GeneratedFile {
  constructor(
    public readonly fileName: string,
    public readonly content: string,
    public readonly fileType: FileType,
    public readonly tableName: string,
    public readonly language: string
  ) {}

  get size(): number {
    return this.content.length;
  }

  isEmpty(): boolean {
    return this.content.trim().length === 0;
  }

  getExtension(): string {
    return this.fileName.split('.').pop() || '';
  }
}

export enum FileType {
  MODEL = 'model',
  CONTROLLER = 'controller',
  REPOSITORY = 'repository',
  VIEW = 'view',
  PROTO = 'proto',
  SEED_DATA = 'seed_data'
}
