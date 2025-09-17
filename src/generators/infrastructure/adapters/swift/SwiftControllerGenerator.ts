/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates Swift controller classes from SQL table definitions
 * with Vapor framework route handlers and async/await patterns.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";

export function generateSwiftController(t: Table): string {
  const className = toPascal(t.name);
  const repositoryName = `${className}Repository`;
  const primaryKeyField = t.columns.find(col => col.isPrimary)?.name || 'id';
  const primaryKeyType = t.columns.find(col => col.isPrimary)?.protoType === 'int32' ? 'Int' : 'String';

  return `import Foundation

class ${className}Controller {
    private let repository: ${repositoryName}
    
    init(repository: ${repositoryName}) {
        self.repository = repository
    }
    
    // GET /${t.name}s - Get all ${t.name}s
    func getAll${className}s() async throws -> [${className}] {
        do {
            return try await repository.findAll()
        } catch {
            throw NSError(domain: "ControllerError", code: 1, userInfo: [NSLocalizedDescriptionKey: "Failed to fetch ${t.name}s: \\(error.localizedDescription)"])
        }
    }
    
    // GET /${t.name}s/{id} - Get ${t.name} by ID
    func get${className}ById(id: ${primaryKeyType}) async throws -> ${className}? {
        do {
            return try await repository.findById(id: id)
        } catch {
            throw NSError(domain: "ControllerError", code: 2, userInfo: [NSLocalizedDescriptionKey: "Failed to fetch ${t.name} with id \\(id): \\(error.localizedDescription)"])
        }
    }
    
    // POST /${t.name}s - Create new ${t.name}
    func create${className}(${toCamel(t.name)}Data: [String: Any]) async throws -> ${className} {
        do {
            // Validate required fields
            ${generateSwiftValidationLogic(t)}
            
            return try await repository.create(data: ${toCamel(t.name)}Data)
        } catch {
            throw NSError(domain: "ControllerError", code: 3, userInfo: [NSLocalizedDescriptionKey: "Failed to create ${t.name}: \\(error.localizedDescription)"])
        }
    }
    
    // PUT /${t.name}s/{id} - Update ${t.name}
    func update${className}(id: ${primaryKeyType}, ${toCamel(t.name)}Data: [String: Any]) async throws -> ${className} {
        do {
            // Check if exists
            guard let existing = try await repository.findById(id: id) else {
                throw NSError(domain: "ControllerError", code: 4, userInfo: [NSLocalizedDescriptionKey: "${t.name} with id \\(id) not found"])
            }
            
            // Update the ID to match the path parameter
            var updatedData = ${toCamel(t.name)}Data
            updatedData["${primaryKeyField}"] = id
            
            return try await repository.update(data: updatedData)
        } catch {
            throw NSError(domain: "ControllerError", code: 5, userInfo: [NSLocalizedDescriptionKey: "Failed to update ${t.name} with id \\(id): \\(error.localizedDescription)"])
        }
    }
    
    // DELETE /${t.name}s/{id} - Delete ${t.name}
    func delete${className}(id: ${primaryKeyType}) async throws -> Bool {
        do {
            guard let existing = try await repository.findById(id: id) else {
                throw NSError(domain: "ControllerError", code: 6, userInfo: [NSLocalizedDescriptionKey: "${t.name} with id \\(id) not found"])
            }
            
            return try await repository.delete(id: id)
        } catch {
            throw NSError(domain: "ControllerError", code: 7, userInfo: [NSLocalizedDescriptionKey: "Failed to delete ${t.name} with id \\(id): \\(error.localizedDescription)"])
        }
    }
    
    // GET /${t.name}s/search?q={query} - Search ${t.name}s
    func search${className}s(query: String) async throws -> [${className}] {
        do {
            return try await repository.search(query: query)
        } catch {
            throw NSError(domain: "ControllerError", code: 8, userInfo: [NSLocalizedDescriptionKey: "Failed to search ${t.name}s: \\(error.localizedDescription)"])
        }
    }
    
    // GET /${t.name}s/count - Get total count
    func get${className}Count() async throws -> Int {
        do {
            return try await repository.count()
        } catch {
            throw NSError(domain: "ControllerError", code: 9, userInfo: [NSLocalizedDescriptionKey: "Failed to get ${t.name} count: \\(error.localizedDescription)"])
        }
    }
    
    // PATCH /${t.name}s/{id}/status - Update specific field (example)
    func update${className}Status(id: ${primaryKeyType}, status: String) async throws -> ${className} {
        do {
            guard let existing = try await repository.findById(id: id) else {
                throw NSError(domain: "ControllerError", code: 10, userInfo: [NSLocalizedDescriptionKey: "${t.name} with id \\(id) not found"])
            }
            
            // This would need to be adapted based on your actual status field
            let updates: [String: Any] = [/* "status": status */]
            let updated = existing.copyWith(updates: updates)
            
            return try await repository.update(data: updated.toJSON())
        } catch {
            throw NSError(domain: "ControllerError", code: 11, userInfo: [NSLocalizedDescriptionKey: "Failed to update ${t.name} status: \\(error.localizedDescription)"])
        }
    }
}`;
}

function generateSwiftValidationLogic(t: Table): string {
  const requiredFields = t.columns.filter(col => !col.isPrimary && col.name !== 'created_at' && col.name !== 'updated_at');
  
  if (requiredFields.length === 0) {
    return '            // No validation needed';
  }

  let validation = '';
  for (const field of requiredFields) {
    const fieldName = field.name;
    validation += `
            guard ${toCamel(t.name)}Data["${fieldName}"] != nil else {
                throw NSError(domain: "ValidationError", code: 1, userInfo: [NSLocalizedDescriptionKey: "${fieldName} is required"])
            }`;
  }
  
  return validation;
}
