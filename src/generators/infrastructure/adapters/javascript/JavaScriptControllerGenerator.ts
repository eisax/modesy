/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates JavaScript controller classes from SQL table definitions
 * with Express.js route handlers and async/await patterns.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";

export function generateJSController(t: Table): string {
  const className = toPascal(t.name);
  const repositoryName = `${className}Repository`;
  const primaryKeyField = t.columns.find(col => col.isPrimary)?.name || 'id';

  return `import { ${className} } from '../models/${t.name}.model.js';
import { ${repositoryName} } from '../repositories/${t.name}.repository.js';

export class ${className}Controller {
  constructor(repository) {
    this.repository = repository;
  }

  // GET /${t.name}s - Get all ${t.name}s
  async getAll${className}s() {
    try {
      return await this.repository.findAll();
    } catch (error) {
      throw new Error(\`Failed to fetch ${t.name}s: \${error}\`);
    }
  }

  // GET /${t.name}s/{id} - Get ${t.name} by ID
  async get${className}ById(id) {
    try {
      return await this.repository.findById(id);
    } catch (error) {
      throw new Error(\`Failed to fetch ${t.name} with id \${id}: \${error}\`);
    }
  }

  // POST /${t.name}s - Create new ${t.name}
  async create${className}(${toCamel(t.name)}) {
    try {
      // Validate required fields
      ${generateJSValidationLogic(t)}
      
      return await this.repository.create(${toCamel(t.name)});
    } catch (error) {
      throw new Error(\`Failed to create ${t.name}: \${error}\`);
    }
  }

  // PUT /${t.name}s/{id} - Update ${t.name}
  async update${className}(id, ${toCamel(t.name)}) {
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
  async delete${className}(id) {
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
  async search${className}s(query) {
    try {
      return await this.repository.search(query);
    } catch (error) {
      throw new Error(\`Failed to search ${t.name}s: \${error}\`);
    }
  }

  // GET /${t.name}s/count - Get total count
  async get${className}Count() {
    try {
      return await this.repository.count();
    } catch (error) {
      throw new Error(\`Failed to get ${t.name} count: \${error}\`);
    }
  }

  // PATCH /${t.name}s/{id}/status - Update specific field (example)
  async update${className}Status(id, status) {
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

function generateJSValidationLogic(t: Table): string {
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
