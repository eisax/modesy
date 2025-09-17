/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates TypeScript controller classes from SQL table definitions
 * with Express.js route handlers and business logic methods.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";

export function generateTSController(t: Table): string {
  const className = toPascal(t.name);
  const repositoryName = `${className}Repository`;
  const primaryKeyField = t.columns.find(col => col.isPrimary)?.name || 'id';
  const primaryKeyType = t.columns.find(col => col.isPrimary)?.protoType === 'int32' ? 'number' : 'string';

  return `import { ${className} } from '../models/${t.name}.model';
import { ${repositoryName} } from '../repositories/${t.name}.repository';

export class ${className}Controller {
  private repository: ${repositoryName};

  constructor(repository: ${repositoryName}) {
    this.repository = repository;
  }

  // GET /${t.name}s - Get all ${t.name}s
  async getAll${className}s(): Promise<${className}[]> {
    try {
      return await this.repository.findAll();
    } catch (error) {
      throw new Error(\`Failed to fetch ${t.name}s: \${error}\`);
    }
  }

  // GET /${t.name}s/{id} - Get ${t.name} by ID
  async get${className}ById(id: ${primaryKeyType}): Promise<${className} | null> {
    try {
      return await this.repository.findById(id);
    } catch (error) {
      throw new Error(\`Failed to fetch ${t.name} with id \${id}: \${error}\`);
    }
  }

  // POST /${t.name}s - Create new ${t.name}
  async create${className}(${toCamel(t.name)}: Partial<${className}>): Promise<${className}> {
    try {
      // Validate required fields
      ${generateTSValidationLogic(t)}
      
      return await this.repository.create(${toCamel(t.name)});
    } catch (error) {
      throw new Error(\`Failed to create ${t.name}: \${error}\`);
    }
  }

  // PUT /${t.name}s/{id} - Update ${t.name}
  async update${className}(id: ${primaryKeyType}, ${toCamel(t.name)}: Partial<${className}>): Promise<${className}> {
    try {
      // Check if exists
      const existing = await this.repository.findById(id);
      if (!existing) {
        throw new Error(\`${t.name} with id \${id} not found\`);
      }

      // Update the ID to match the path parameter
      const updated${className} = { ...${toCamel(t.name)}, ${primaryKeyField}: id };
      
      return await this.repository.update(updated${className});
    } catch (error) {
      throw new Error(\`Failed to update ${t.name} with id \${id}: \${error}\`);
    }
  }

  // DELETE /${t.name}s/{id} - Delete ${t.name}
  async delete${className}(id: ${primaryKeyType}): Promise<boolean> {
    try {
      const existing = await this.repository.findById(id);
      if (!existing) {
        throw new Error(\`${t.name} with id \${id} not found\`);
      }

      return await this.repository.delete(id);
    } catch (error) {
      throw new Error(\`Failed to delete ${t.name} with id \${id}: \${error}\`);
    }
  }

  // GET /${t.name}s/search?q={query} - Search ${t.name}s
  async search${className}s(query: string): Promise<${className}[]> {
    try {
      return await this.repository.search(query);
    } catch (error) {
      throw new Error(\`Failed to search ${t.name}s: \${error}\`);
    }
  }

  // GET /${t.name}s/count - Get total count
  async get${className}Count(): Promise<number> {
    try {
      return await this.repository.count();
    } catch (error) {
      throw new Error(\`Failed to get ${t.name} count: \${error}\`);
    }
  }

  // PATCH /${t.name}s/{id}/status - Update specific field (example)
  async update${className}Status(id: ${primaryKeyType}, status: string): Promise<${className}> {
    try {
      const existing = await this.repository.findById(id);
      if (!existing) {
        throw new Error(\`${t.name} with id \${id} not found\`);
      }

      // This would need to be adapted based on your actual status field
      const updated = existing.copyWith({ /* status: status */ });
      return await this.repository.update(updated);
    } catch (error) {
      throw new Error(\`Failed to update ${t.name} status: \${error}\`);
    }
  }
}`;
}

function generateTSValidationLogic(t: Table): string {
  const requiredFields = t.columns.filter(col => !col.isPrimary && col.name !== 'created_at' && col.name !== 'updated_at');
  
  if (requiredFields.length === 0) {
    return '// No validation needed';
  }

  let validation = '';
  for (const field of requiredFields) {
    const fieldName = field.name;
    validation += `
      if (!${toCamel(t.name)}.${fieldName}) {
        throw new Error('${fieldName} is required');
      }`;
  }
  
  return validation;
}
