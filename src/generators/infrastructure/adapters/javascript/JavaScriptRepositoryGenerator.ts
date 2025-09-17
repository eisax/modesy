/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates JavaScript repository classes from SQL table definitions
 * with database access patterns and promise-based operations.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";

export function generateJSRepository(t: Table): string {
  const className = toPascal(t.name);
  const primaryKeyField = t.columns.find(col => col.isPrimary)?.name || 'id';

  return `import { ${className} } from '../models/${t.name}.model.js';

export class InMemory${className}Repository {
  constructor() {
    this.items = [];
    this.nextId = 1;
  }

  async findAll() {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 100));
    return [...this.items];
  }

  async findById(id) {
    await new Promise(resolve => setTimeout(resolve, 50));
    return this.items.find(item => item.${primaryKeyField} === id) || null;
  }

  async create(${toCamel(t.name)}) {
    await new Promise(resolve => setTimeout(resolve, 150));
    
    // Generate new ID
    const newId = this.generateId();
    const new${className} = new ${className}({ ...${toCamel(t.name)}, ${primaryKeyField}: newId });
    
    this.items.push(new${className});
    return new${className};
  }

  async update(${toCamel(t.name)}) {
    await new Promise(resolve => setTimeout(resolve, 200));
    
    const index = this.items.findIndex(item => item.${primaryKeyField} === ${toCamel(t.name)}.${primaryKeyField});
    if (index === -1) {
      throw new Error(\`${className} with ${primaryKeyField} \${${toCamel(t.name)}.${primaryKeyField}} not found\`);
    }
    
    this.items[index] = ${toCamel(t.name)};
    return ${toCamel(t.name)};
  }

  async delete(id) {
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const index = this.items.findIndex(item => item.${primaryKeyField} === id);
    if (index === -1) {
      return false;
    }
    
    this.items.splice(index, 1);
    return true;
  }

  async search(query) {
    await new Promise(resolve => setTimeout(resolve, 200));
    
    if (!query) return [...this.items];
    
    const lowercaseQuery = query.toLowerCase();
    return this.items.filter(item => {
      // Search in all string fields
      ${generateJSSearchFields(t)}
      return false;
    });
  }

  async count() {
    await new Promise(resolve => setTimeout(resolve, 50));
    return this.items.length;
  }

  generateId() {
    return this.nextId++;
  }
}

// Database implementation (placeholder)
export class Database${className}Repository {
  // This would contain actual database operations
  // For now, it's just a placeholder that throws not implemented errors
  
  async findAll() {
    throw new Error('Database implementation not yet available');
  }

  async findById(id) {
    throw new Error('Database implementation not yet available');
  }

  async create(${toCamel(t.name)}) {
    throw new Error('Database implementation not yet available');
  }

  async update(${toCamel(t.name)}) {
    throw new Error('Database implementation not yet available');
  }

  async delete(id) {
    throw new Error('Database implementation not yet available');
  }

  async search(query) {
    throw new Error('Database implementation not yet available');
  }

  async count() {
    throw new Error('Database implementation not yet available');
  }
}`;
}

function generateJSSearchFields(t: Table): string {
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
