/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates Swift repository classes from SQL table definitions
 * with Vapor Fluent ORM integration and database access patterns.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";

export function generateSwiftRepository(t: Table): string {
  const className = toPascal(t.name);
  const primaryKeyField = t.columns.find(col => col.isPrimary)?.name || 'id';
  const primaryKeyType = t.columns.find(col => col.isPrimary)?.protoType === 'int32' ? 'Int' : 'String';

  return `import Foundation

protocol ${className}Repository {
    func findAll() async throws -> [${className}]
    func findById(id: ${primaryKeyType}) async throws -> ${className}?
    func create(data: [String: Any]) async throws -> ${className}
    func update(data: [String: Any]) async throws -> ${className}
    func delete(id: ${primaryKeyType}) async throws -> Bool
    func search(query: String) async throws -> [${className}]
    func count() async throws -> Int
}

class InMemory${className}Repository: ${className}Repository {
    private var items: [${className}] = []
    private var nextId: ${primaryKeyType} = ${primaryKeyType === 'Int' ? '1' : '"1"'}
    private let queue = DispatchQueue(label: "repository.queue", attributes: .concurrent)
    
    func findAll() async throws -> [${className}] {
        // Simulate network delay
        try await Task.sleep(nanoseconds: 100_000_000) // 100ms
        
        return await withCheckedContinuation { continuation in
            queue.async {
                continuation.resume(returning: self.items)
            }
        }
    }
    
    func findById(id: ${primaryKeyType}) async throws -> ${className}? {
        try await Task.sleep(nanoseconds: 50_000_000) // 50ms
        
        return await withCheckedContinuation { continuation in
            queue.async {
                let item = self.items.first { item in
                    item.${primaryKeyField} == id
                }
                continuation.resume(returning: item)
            }
        }
    }
    
    func create(data: [String: Any]) async throws -> ${className} {
        try await Task.sleep(nanoseconds: 150_000_000) // 150ms
        
        return await withCheckedContinuation { continuation in
            queue.async(flags: .barrier) {
                // Generate new ID
                let newId = self.generateId()
                var newData = data
                newData["${primaryKeyField}"] = newId
                
                guard let new${className} = ${className}.fromJSON(newData) else {
                    continuation.resume(throwing: NSError(domain: "RepositoryError", code: 1, userInfo: [NSLocalizedDescriptionKey: "Failed to create ${className} from data"]))
                    return
                }
                
                self.items.append(new${className})
                continuation.resume(returning: new${className})
            }
        }
    }
    
    func update(data: [String: Any]) async throws -> ${className} {
        try await Task.sleep(nanoseconds: 200_000_000) // 200ms
        
        return await withCheckedContinuation { continuation in
            queue.async(flags: .barrier) {
                guard let id = data["${primaryKeyField}"] as? ${primaryKeyType} else {
                    continuation.resume(throwing: NSError(domain: "RepositoryError", code: 2, userInfo: [NSLocalizedDescriptionKey: "Missing ${primaryKeyField} in data"]))
                    return
                }
                
                guard let index = self.items.firstIndex(where: { $0.${primaryKeyField} == id }) else {
                    continuation.resume(throwing: NSError(domain: "RepositoryError", code: 3, userInfo: [NSLocalizedDescriptionKey: "${className} with ${primaryKeyField} \\(id) not found"]))
                    return
                }
                
                guard let updated${className} = ${className}.fromJSON(data) else {
                    continuation.resume(throwing: NSError(domain: "RepositoryError", code: 4, userInfo: [NSLocalizedDescriptionKey: "Failed to create ${className} from data"]))
                    return
                }
                
                self.items[index] = updated${className}
                continuation.resume(returning: updated${className})
            }
        }
    }
    
    func delete(id: ${primaryKeyType}) async throws -> Bool {
        try await Task.sleep(nanoseconds: 100_000_000) // 100ms
        
        return await withCheckedContinuation { continuation in
            queue.async(flags: .barrier) {
                if let index = self.items.firstIndex(where: { $0.${primaryKeyField} == id }) {
                    self.items.remove(at: index)
                    continuation.resume(returning: true)
                } else {
                    continuation.resume(returning: false)
                }
            }
        }
    }
    
    func search(query: String) async throws -> [${className}] {
        try await Task.sleep(nanoseconds: 200_000_000) // 200ms
        
        return await withCheckedContinuation { continuation in
            queue.async {
                if query.isEmpty {
                    continuation.resume(returning: self.items)
                    return
                }
                
                let lowercaseQuery = query.lowercased()
                let results = self.items.filter { item in
                    // Search in all string fields
                    ${generateSwiftSearchFields(t)}
                    return false
                }
                continuation.resume(returning: results)
            }
        }
    }
    
    func count() async throws -> Int {
        try await Task.sleep(nanoseconds: 50_000_000) // 50ms
        
        return await withCheckedContinuation { continuation in
            queue.async {
                continuation.resume(returning: self.items.count)
            }
        }
    }
    
    private func generateId() -> ${primaryKeyType} {
        ${primaryKeyType === 'Int' ? 'let currentId = nextId; nextId += 1; return currentId' : 'let currentId = nextId; nextId = "\\(Int(nextId) ?? 0 + 1)"; return currentId'}
    }
}

// Database implementation (placeholder)
class Database${className}Repository: ${className}Repository {
    // This would contain actual database operations
    // For now, it's just a placeholder that throws not implemented errors
    
    func findAll() async throws -> [${className}] {
        throw NSError(domain: "NotImplementedError", code: 1, userInfo: [NSLocalizedDescriptionKey: "Database implementation not yet available"])
    }
    
    func findById(id: ${primaryKeyType}) async throws -> ${className}? {
        throw NSError(domain: "NotImplementedError", code: 2, userInfo: [NSLocalizedDescriptionKey: "Database implementation not yet available"])
    }
    
    func create(data: [String: Any]) async throws -> ${className} {
        throw NSError(domain: "NotImplementedError", code: 3, userInfo: [NSLocalizedDescriptionKey: "Database implementation not yet available"])
    }
    
    func update(data: [String: Any]) async throws -> ${className} {
        throw NSError(domain: "NotImplementedError", code: 4, userInfo: [NSLocalizedDescriptionKey: "Database implementation not yet available"])
    }
    
    func delete(id: ${primaryKeyType}) async throws -> Bool {
        throw NSError(domain: "NotImplementedError", code: 5, userInfo: [NSLocalizedDescriptionKey: "Database implementation not yet available"])
    }
    
    func search(query: String) async throws -> [${className}] {
        throw NSError(domain: "NotImplementedError", code: 6, userInfo: [NSLocalizedDescriptionKey: "Database implementation not yet available"])
    }
    
    func count() async throws -> Int {
        throw NSError(domain: "NotImplementedError", code: 7, userInfo: [NSLocalizedDescriptionKey: "Database implementation not yet available"])
    }
}`;
}

function generateSwiftSearchFields(t: Table): string {
  const stringFields = t.columns.filter(col => col.protoType === 'string');
  
  if (stringFields.length === 0) {
    return '                    // No string fields to search';
  }

  let searchLogic = '';
  for (const field of stringFields) {
    searchLogic += `
                    item.${field.name}?.lowercased().contains(lowercaseQuery) == true ||`;
  }
  
  return searchLogic;
}
