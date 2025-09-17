/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates Kotlin controller classes from SQL table definitions
 * with Spring Boot annotations and REST API endpoints.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";

export function generateKotlinController(t: Table): string {
  const className = toPascal(t.name);
  const repositoryName = `${className}Repository`;
  const primaryKeyField = t.columns.find(col => col.isPrimary)?.name || 'id';
  const primaryKeyType = t.columns.find(col => col.isPrimary)?.protoType === 'int32' ? 'Int' : 'String';

  return `import ${className}Data
import ${className}

class ${className}Controller(
    private val repository: ${repositoryName}
) {

    // GET /${t.name}s - Get all ${t.name}s
    suspend fun getAll${className}s(): List<${className}> {
        return try {
            repository.findAll()
        } catch (e: Exception) {
            throw Exception("Failed to fetch ${t.name}s: \${e.message}")
        }
    }

    // GET /${t.name}s/{id} - Get ${t.name} by ID
    suspend fun get${className}ById(id: ${primaryKeyType}): ${className}? {
        return try {
            repository.findById(id)
        } catch (e: Exception) {
            throw Exception("Failed to fetch ${t.name} with id \$id: \${e.message}")
        }
    }

    // POST /${t.name}s - Create new ${t.name}
    suspend fun create${className}(${toCamel(t.name)}Data: ${className}Data): ${className} {
        return try {
            // Validate required fields
            ${generateKotlinValidationLogic(t)}
            
            repository.create(${toCamel(t.name)}Data)
        } catch (e: Exception) {
            throw Exception("Failed to create ${t.name}: \${e.message}")
        }
    }

    // PUT /${t.name}s/{id} - Update ${t.name}
    suspend fun update${className}(id: ${primaryKeyType}, ${toCamel(t.name)}Data: ${className}Data): ${className} {
        return try {
            // Check if exists
            val existing = repository.findById(id)
            if (existing == null) {
                throw Exception("${t.name} with id \$id not found")
            }

            // Update the ID to match the path parameter
            val updatedData = ${toCamel(t.name)}Data.copy(${primaryKeyField} = id)
            
            repository.update(updatedData)
        } catch (e: Exception) {
            throw Exception("Failed to update ${t.name} with id \$id: \${e.message}")
        }
    }

    // DELETE /${t.name}s/{id} - Delete ${t.name}
    suspend fun delete${className}(id: ${primaryKeyType}): Boolean {
        return try {
            val existing = repository.findById(id)
            if (existing == null) {
                throw Exception("${t.name} with id \$id not found")
            }

            repository.delete(id)
        } catch (e: Exception) {
            throw Exception("Failed to delete ${t.name} with id \$id: \${e.message}")
        }
    }

    // GET /${t.name}s/search?q={query} - Search ${t.name}s
    suspend fun search${className}s(query: String): List<${className}> {
        return try {
            repository.search(query)
        } catch (e: Exception) {
            throw Exception("Failed to search ${t.name}s: \${e.message}")
        }
    }

    // GET /${t.name}s/count - Get total count
    suspend fun get${className}Count(): Int {
        return try {
            repository.count()
        } catch (e: Exception) {
            throw Exception("Failed to get ${t.name} count: \${e.message}")
        }
    }

    // PATCH /${t.name}s/{id}/status - Update specific field (example)
    suspend fun update${className}Status(id: ${primaryKeyType}, status: String): ${className} {
        return try {
            val existing = repository.findById(id)
            if (existing == null) {
                throw Exception("${t.name} with id \$id not found")
            }

            // This would need to be adapted based on your actual status field
            val updated = existing.copyWith(mapOf(/* "status" to status */))
            repository.update(updated.toData())
        } catch (e: Exception) {
            throw Exception("Failed to update ${t.name} status: \${e.message}")
        }
    }
}`;
}

function generateKotlinValidationLogic(t: Table): string {
  const requiredFields = t.columns.filter(col => !col.isPrimary && col.name !== 'created_at' && col.name !== 'updated_at');
  
  if (requiredFields.length === 0) {
    return '// No validation needed';
  }

  let validation = '';
  for (const field of requiredFields) {
    const fieldName = field.name;
    validation += `
            if (${toCamel(t.name)}Data.${fieldName} == null) {
                throw Exception("${fieldName} is required")
            }`;
  }
  
  return validation;
}
