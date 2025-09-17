/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates Java controller classes from SQL table definitions
 * with Spring Boot REST controllers and annotation-based configuration.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";

export function generateJavaController(t: Table): string {
  const className = toPascal(t.name);
  const repositoryName = `${className}Repository`;
  const primaryKeyField = t.columns.find(col => col.isPrimary)?.name || 'id';
  const primaryKeyType = t.columns.find(col => col.isPrimary)?.protoType === 'int32' ? 'Long' : 'String';

  return `package com.example.controllers;

import com.example.models.${className};
import com.example.repositories.${repositoryName};
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;

public class ${className}Controller {
    private final ${repositoryName} repository;

    public ${className}Controller(${repositoryName} repository) {
        this.repository = repository;
    }

    // GET /${t.name}s - Get all ${t.name}s
    public CompletableFuture<List<${className}>> getAll${className}s() {
        return CompletableFuture.supplyAsync(() -> {
            try {
                return repository.findAll();
            } catch (Exception e) {
                throw new RuntimeException("Failed to fetch ${t.name}s: " + e.getMessage());
            }
        });
    }

    // GET /${t.name}s/{id} - Get ${t.name} by ID
    public CompletableFuture<${className}> get${className}ById(${primaryKeyType} id) {
        return CompletableFuture.supplyAsync(() -> {
            try {
                return repository.findById(id);
            } catch (Exception e) {
                throw new RuntimeException("Failed to fetch ${t.name} with id " + id + ": " + e.getMessage());
            }
        });
    }

    // POST /${t.name}s - Create new ${t.name}
    public CompletableFuture<${className}> create${className}(Map<String, Object> ${toCamel(t.name)}Data) {
        return CompletableFuture.supplyAsync(() -> {
            try {
                // Validate required fields
                ${generateJavaValidationLogic(t)}
                
                return repository.create(${toCamel(t.name)}Data);
            } catch (Exception e) {
                throw new RuntimeException("Failed to create ${t.name}: " + e.getMessage());
            }
        });
    }

    // PUT /${t.name}s/{id} - Update ${t.name}
    public CompletableFuture<${className}> update${className}(${primaryKeyType} id, Map<String, Object> ${toCamel(t.name)}Data) {
        return CompletableFuture.supplyAsync(() -> {
            try {
                // Check if exists
                ${className} existing = repository.findById(id);
                if (existing == null) {
                    throw new RuntimeException("${t.name} with id " + id + " not found");
                }

                // Update the ID to match the path parameter
                ${toCamel(t.name)}Data.put("${primaryKeyField}", id);
                
                return repository.update(${toCamel(t.name)}Data);
            } catch (Exception e) {
                throw new RuntimeException("Failed to update ${t.name} with id " + id + ": " + e.getMessage());
            }
        });
    }

    // DELETE /${t.name}s/{id} - Delete ${t.name}
    public CompletableFuture<Boolean> delete${className}(${primaryKeyType} id) {
        return CompletableFuture.supplyAsync(() -> {
            try {
                ${className} existing = repository.findById(id);
                if (existing == null) {
                    throw new RuntimeException("${t.name} with id " + id + " not found");
                }

                return repository.delete(id);
            } catch (Exception e) {
                throw new RuntimeException("Failed to delete ${t.name} with id " + id + ": " + e.getMessage());
            }
        });
    }

    // GET /${t.name}s/search?q={query} - Search ${t.name}s
    public CompletableFuture<List<${className}>> search${className}s(String query) {
        return CompletableFuture.supplyAsync(() -> {
            try {
                return repository.search(query);
            } catch (Exception e) {
                throw new RuntimeException("Failed to search ${t.name}s: " + e.getMessage());
            }
        });
    }

    // GET /${t.name}s/count - Get total count
    public CompletableFuture<Long> get${className}Count() {
        return CompletableFuture.supplyAsync(() -> {
            try {
                return repository.count();
            } catch (Exception e) {
                throw new RuntimeException("Failed to get ${t.name} count: " + e.getMessage());
            }
        });
    }

    // PATCH /${t.name}s/{id}/status - Update specific field (example)
    public CompletableFuture<${className}> update${className}Status(${primaryKeyType} id, String status) {
        return CompletableFuture.supplyAsync(() -> {
            try {
                ${className} existing = repository.findById(id);
                if (existing == null) {
                    throw new RuntimeException("${t.name} with id " + id + " not found");
                }

                // This would need to be adapted based on your actual status field
                ${className} updated = existing.copyWith(Map.of(/* "status", status */));
                return repository.update(updated.toJSON());
            } catch (Exception e) {
                throw new RuntimeException("Failed to update ${t.name} status: " + e.getMessage());
            }
        });
    }
}`;
}

function generateJavaValidationLogic(t: Table): string {
  const requiredFields = t.columns.filter(col => !col.isPrimary && col.name !== 'created_at' && col.name !== 'updated_at');
  
  if (requiredFields.length === 0) {
    return '                // No validation needed';
  }

  let validation = '';
  for (const field of requiredFields) {
    const fieldName = field.name;
    validation += `
                if (!${toCamel(t.name)}Data.containsKey("${fieldName}") || ${toCamel(t.name)}Data.get("${fieldName}") == null) {
                    throw new RuntimeException("${fieldName} is required");
                }`;
  }
  
  return validation;
}
