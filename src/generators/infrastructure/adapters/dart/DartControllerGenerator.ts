/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates Dart controller classes from SQL table definitions
 * with CRUD operations and business logic methods.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";

export function generateController(t: Table): string {
  const className = toPascal(t.name);
  const repositoryName = `${className}Repository`;
  const primaryKeyField = t.columns.find(col => col.isPrimary)?.name || 'id';
  const primaryKeyType = t.columns.find(col => col.isPrimary)?.protoType === 'int32' ? 'int' : 'String';

  return `import '../models/${t.name}_model.dart';
import '../repositories/${t.name}_repository.dart';

class ${className}Controller {
  final ${repositoryName} _repository;

  ${className}Controller({required ${repositoryName} repository}) : _repository = repository;

  // GET /${t.name}s - Get all ${t.name}s
  Future<List<${className}>> getAll${className}s() async {
    try {
      return await _repository.findAll();
    } catch (e) {
      throw Exception('Failed to fetch ${t.name}s: \$e');
    }
  }

  // GET /${t.name}s/{id} - Get ${t.name} by ID
  Future<${className}?> get${className}ById(${primaryKeyType} id) async {
    try {
      return await _repository.findById(id);
    } catch (e) {
      throw Exception('Failed to fetch ${t.name} with id \$id: \$e');
    }
  }

  // POST /${t.name}s - Create new ${t.name}
  Future<${className}> create${className}(${className} ${toCamel(t.name)}) async {
    try {
      // Validate required fields
      ${generateValidationLogic(t)}
      
      return await _repository.create(${toCamel(t.name)});
    } catch (e) {
      throw Exception('Failed to create ${t.name}: \$e');
    }
  }

  // PUT /${t.name}s/{id} - Update ${t.name}
  Future<${className}> update${className}(${primaryKeyType} id, ${className} ${toCamel(t.name)}) async {
    try {
      // Check if exists
      final existing = await _repository.findById(id);
      if (existing == null) {
        throw Exception('${t.name} with id \$id not found');
      }

      // Update the ID to match the path parameter
      final updated${className} = ${toCamel(t.name)}.copyWith(${primaryKeyField}: id);
      
      return await _repository.update(updated${className});
    } catch (e) {
      throw Exception('Failed to update ${t.name} with id \$id: \$e');
    }
  }

  // DELETE /${t.name}s/{id} - Delete ${t.name}
  Future<bool> delete${className}(${primaryKeyType} id) async {
    try {
      final existing = await _repository.findById(id);
      if (existing == null) {
        throw Exception('${t.name} with id \$id not found');
      }

      return await _repository.delete(id);
    } catch (e) {
      throw Exception('Failed to delete ${t.name} with id \$id: \$e');
    }
  }

  // GET /${t.name}s/search?q={query} - Search ${t.name}s
  Future<List<${className}>> search${className}s(String query) async {
    try {
      return await _repository.search(query);
    } catch (e) {
      throw Exception('Failed to search ${t.name}s: \$e');
    }
  }

  // GET /${t.name}s/count - Get total count
  Future<int> get${className}Count() async {
    try {
      return await _repository.count();
    } catch (e) {
      throw Exception('Failed to get ${t.name} count: \$e');
    }
  }

  // PATCH /${t.name}s/{id}/status - Update specific field (example)
  Future<${className}> update${className}Status(${primaryKeyType} id, String status) async {
    try {
      final existing = await _repository.findById(id);
      if (existing == null) {
        throw Exception('${t.name} with id \$id not found');
      }

      // This would need to be adapted based on your actual status field
      final updated = existing.copyWith(/* status: status */);
      return await _repository.update(updated);
    } catch (e) {
      throw Exception('Failed to update ${t.name} status: \$e');
    }
  }
}`;
}

function generateValidationLogic(t: Table): string {
  const requiredFields = t.columns.filter(col => !col.isPrimary && col.name !== 'created_at' && col.name !== 'updated_at');
  
  if (requiredFields.length === 0) {
    return '// No validation needed';
  }

  let validation = '';
  for (const field of requiredFields) {
    const fieldName = field.name;
    const fieldType = field.protoType === 'string' ? 'String' : 
                     field.protoType === 'int32' ? 'int' : 
                     field.protoType === 'int64' ? 'int' : 
                     field.protoType === 'bool' ? 'bool' : 'String';
    
    validation += `
      if (${toCamel(t.name)}.${fieldName} == null) {
        throw Exception('${fieldName} is required');
      }`;
  }
  
  return validation;
}
