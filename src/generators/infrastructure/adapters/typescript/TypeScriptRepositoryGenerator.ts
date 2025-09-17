/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates TypeScript repository classes from SQL table definitions
 * with database access patterns and ORM integration.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";

export function generateTSRepository(t: Table): string {
  const className = toPascal(t.name);
  const primaryKeyField = t.columns.find(col => col.isPrimary)?.name || 'id';
  const primaryKeyType = t.columns.find(col => col.isPrimary)?.protoType === 'int32' ? 'number' : 'string';

  return `import { ${className} } from '../models/${t.name}.model';

export interface ${className}Repository {
  findAll(): Promise<${className}[]>;
  findById(id: ${primaryKeyType}): Promise<${className} | null>;
  create(${toCamel(t.name)}: Partial<${className}>): Promise<${className}>;
  update(${toCamel(t.name)}: ${className}): Promise<${className}>;
  delete(id: ${primaryKeyType}): Promise<boolean>;
  search(query: string): Promise<${className}[]>;
  count(): Promise<number>;
}

export class InMemory${className}Repository implements ${className}Repository {
  private items: ${className}[] = [];
  private nextId: ${primaryKeyType} = ${primaryKeyType === 'number' ? '1' : "'1'"};

  async findAll(): Promise<${className}[]> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 100));
    return [...this.items];
  }

  async findById(id: ${primaryKeyType}): Promise<${className} | null> {
    await new Promise(resolve => setTimeout(resolve, 50));
    return this.items.find(item => item.${primaryKeyField} === id) || null;
  }

  async create(${toCamel(t.name)}: Partial<${className}>): Promise<${className}> {
    await new Promise(resolve => setTimeout(resolve, 150));
    
    // Generate new ID
    const newId = this.generateId();
    const new${className} = new ${className}({ ...${toCamel(t.name)}, ${primaryKeyField}: newId });
    
    this.items.push(new${className});
    return new${className};
  }

  async update(${toCamel(t.name)}: ${className}): Promise<${className}> {
    await new Promise(resolve => setTimeout(resolve, 200));
    
    const index = this.items.findIndex(item => item.${primaryKeyField} === ${toCamel(t.name)}.${primaryKeyField});
    if (index === -1) {
      throw new Error(\`${className} with ${primaryKeyField} \${${toCamel(t.name)}.${primaryKeyField}} not found\`);
    }
    
    this.items[index] = ${toCamel(t.name)};
    return ${toCamel(t.name)};
  }

  async delete(id: ${primaryKeyType}): Promise<boolean> {
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const index = this.items.findIndex(item => item.${primaryKeyField} === id);
    if (index === -1) {
      return false;
    }
    
    this.items.splice(index, 1);
    return true;
  }

  async search(query: string): Promise<${className}[]> {
    await new Promise(resolve => setTimeout(resolve, 200));
    
    if (!query) return [...this.items];
    
    const lowercaseQuery = query.toLowerCase();
    return this.items.filter(item => {
      // Search in all string fields
      ${generateTSSearchFields(t)}
      return false;
    });
  }

  async count(): Promise<number> {
    await new Promise(resolve => setTimeout(resolve, 50));
    return this.items.length;
  }

  private generateId(): ${primaryKeyType} {
    ${primaryKeyType === 'number' ? 'return this.nextId++;' : 'return (this.nextId++).toString();'}
  }
}

// Database implementation (placeholder)
export class Database${className}Repository implements ${className}Repository {
  // This would contain actual database operations
  // For now, it's just a placeholder that throws not implemented errors
  
  async findAll(): Promise<${className}[]> {
    throw new Error('Database implementation not yet available');
  }

  async findById(id: ${primaryKeyType}): Promise<${className} | null> {
    throw new Error('Database implementation not yet available');
  }

  async create(${toCamel(t.name)}: Partial<${className}>): Promise<${className}> {
    throw new Error('Database implementation not yet available');
  }

  async update(${toCamel(t.name)}: ${className}): Promise<${className}> {
    throw new Error('Database implementation not yet available');
  }

  async delete(id: ${primaryKeyType}): Promise<boolean> {
    throw new Error('Database implementation not yet available');
  }

  async search(query: string): Promise<${className}[]> {
    throw new Error('Database implementation not yet available');
  }

  async count(): Promise<number> {
    throw new Error('Database implementation not yet available');
  }
}`;
}

function generateTSSearchFields(t: Table): string {
  const stringFields = t.columns.filter(col => col.protoType === 'string');
  
  if (stringFields.length === 0) {
    return '// No string fields to search';
  }

  let searchLogic = '';
  for (const field of stringFields) {
    searchLogic += `
      if (item.${field.name}?.toLowerCase().includes(lowercaseQuery)) {
        return true;
      }`;
  }
  
  return searchLogic;
}
