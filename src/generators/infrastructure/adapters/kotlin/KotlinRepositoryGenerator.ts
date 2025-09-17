/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates Kotlin repository classes from SQL table definitions
 * with Spring Data JPA repository interfaces and custom queries.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";

export function generateKotlinRepository(t: Table): string {
  const className = toPascal(t.name);
  const primaryKeyField = t.columns.find(col => col.isPrimary)?.name || 'id';
  const primaryKeyType = t.columns.find(col => col.isPrimary)?.protoType === 'int32' ? 'Int' : 'String';

  return `import ${className}Data
import ${className}
import kotlinx.coroutines.delay

interface ${className}Repository {
    suspend fun findAll(): List<${className}>
    suspend fun findById(id: ${primaryKeyType}): ${className}?
    suspend fun create(data: ${className}Data): ${className}
    suspend fun update(data: ${className}Data): ${className}
    suspend fun delete(id: ${primaryKeyType}): Boolean
    suspend fun search(query: String): List<${className}>
    suspend fun count(): Int
}

class InMemory${className}Repository : ${className}Repository {
    private val items = mutableListOf<${className}>()
    private var nextId: ${primaryKeyType} = ${primaryKeyType === 'Int' ? '1' : '"1"'}

    override suspend fun findAll(): List<${className}> {
        // Simulate network delay
        delay(100)
        return items.toList()
    }

    override suspend fun findById(id: ${primaryKeyType}): ${className}? {
        delay(50)
        return items.find { it.${primaryKeyField} == id }
    }

    override suspend fun create(data: ${className}Data): ${className} {
        delay(150)
        
        // Generate new ID
        val newId = generateId()
        val newData = data.copy(${primaryKeyField} = newId)
        val new${className} = ${className}(newData)
        
        items.add(new${className})
        return new${className}
    }

    override suspend fun update(data: ${className}Data): ${className} {
        delay(200)
        
        val index = items.indexOfFirst { it.${primaryKeyField} == data.${primaryKeyField} }
        if (index == -1) {
            throw Exception("${className} with ${primaryKeyField} \${data.${primaryKeyField}} not found")
        }
        
        val updated${className} = ${className}(data)
        items[index] = updated${className}
        return updated${className}
    }

    override suspend fun delete(id: ${primaryKeyType}): Boolean {
        delay(100)
        
        val index = items.indexOfFirst { it.${primaryKeyField} == id }
        if (index == -1) {
            return false
        }
        
        items.removeAt(index)
        return true
    }

    override suspend fun search(query: String): List<${className}> {
        delay(200)
        
        if (query.isEmpty()) return items.toList()
        
        val lowercaseQuery = query.lowercase()
        return items.filter { item ->
            // Search in all string fields
            ${generateKotlinSearchFields(t)}
            false
        }
    }

    override suspend fun count(): Int {
        delay(50)
        return items.size
    }

    private fun generateId(): ${primaryKeyType} {
        ${primaryKeyType === 'Int' ? 'return nextId++' : 'return (nextId++).toString()'}
    }
}

// Database implementation (placeholder)
class Database${className}Repository : ${className}Repository {
    // This would contain actual database operations
    // For now, it's just a placeholder that throws not implemented errors
    
    override suspend fun findAll(): List<${className}> {
        throw NotImplementedError("Database implementation not yet available")
    }

    override suspend fun findById(id: ${primaryKeyType}): ${className}? {
        throw NotImplementedError("Database implementation not yet available")
    }

    override suspend fun create(data: ${className}Data): ${className} {
        throw NotImplementedError("Database implementation not yet available")
    }

    override suspend fun update(data: ${className}Data): ${className} {
        throw NotImplementedError("Database implementation not yet available")
    }

    override suspend fun delete(id: ${primaryKeyType}): Boolean {
        throw NotImplementedError("Database implementation not yet available")
    }

    override suspend fun search(query: String): List<${className}> {
        throw NotImplementedError("Database implementation not yet available")
    }

    override suspend fun count(): Int {
        throw NotImplementedError("Database implementation not yet available")
    }
}`;
}

function generateKotlinSearchFields(t: Table): string {
  const stringFields = t.columns.filter(col => col.protoType === 'string');
  
  if (stringFields.length === 0) {
    return '// No string fields to search';
  }

  let searchLogic = '';
  for (const field of stringFields) {
    searchLogic += `
            item.${field.name}?.lowercase()?.contains(lowercaseQuery) == true ||`;
  }
  
  return searchLogic;
}
