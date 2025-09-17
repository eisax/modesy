/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates C# controller classes from SQL table definitions
 * with ASP.NET Core Web API controllers and dependency injection.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";

export function generateCSharpController(t: Table): string {
  const className = toPascal(t.name);
  const repositoryName = `${className}Repository`;
  const primaryKeyField = t.columns.find(col => col.isPrimary)?.name || 'id';
  const primaryKeyType = t.columns.find(col => col.isPrimary)?.protoType === 'int32' ? 'long' : 'string';

  return `using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Example.Models;
using Example.Repositories;

namespace Example.Controllers
{
    public class ${className}Controller
    {
        private readonly ${repositoryName} _repository;

        public ${className}Controller(${repositoryName} repository)
        {
            _repository = repository;
        }

        // GET /${t.name}s - Get all ${t.name}s
        public async Task<List<${className}>> GetAll${className}sAsync()
        {
            try
            {
                return await _repository.FindAllAsync();
            }
            catch (Exception ex)
            {
                throw new Exception($"Failed to fetch ${t.name}s: {ex.Message}");
            }
        }

        // GET /${t.name}s/{id} - Get ${t.name} by ID
        public async Task<${className}> Get${className}ByIdAsync(${primaryKeyType} id)
        {
            try
            {
                return await _repository.FindByIdAsync(id);
            }
            catch (Exception ex)
            {
                throw new Exception($"Failed to fetch ${t.name} with id {id}: {ex.Message}");
            }
        }

        // POST /${t.name}s - Create new ${t.name}
        public async Task<${className}> Create${className}Async(Dictionary<string, object> ${toCamel(t.name)}Data)
        {
            try
            {
                // Validate required fields
                ${generateCSharpValidationLogic(t)}
                
                return await _repository.CreateAsync(${toCamel(t.name)}Data);
            }
            catch (Exception ex)
            {
                throw new Exception($"Failed to create ${t.name}: {ex.Message}");
            }
        }

        // PUT /${t.name}s/{id} - Update ${t.name}
        public async Task<${className}> Update${className}Async(${primaryKeyType} id, Dictionary<string, object> ${toCamel(t.name)}Data)
        {
            try
            {
                // Check if exists
                var existing = await _repository.FindByIdAsync(id);
                if (existing == null)
                {
                    throw new Exception($"${t.name} with id {id} not found");
                }

                // Update the ID to match the path parameter
                ${toCamel(t.name)}Data["${primaryKeyField}"] = id;
                
                return await _repository.UpdateAsync(${toCamel(t.name)}Data);
            }
            catch (Exception ex)
            {
                throw new Exception($"Failed to update ${t.name} with id {id}: {ex.Message}");
            }
        }

        // DELETE /${t.name}s/{id} - Delete ${t.name}
        public async Task<bool> Delete${className}Async(${primaryKeyType} id)
        {
            try
            {
                var existing = await _repository.FindByIdAsync(id);
                if (existing == null)
                {
                    throw new Exception($"${t.name} with id {id} not found");
                }

                return await _repository.DeleteAsync(id);
            }
            catch (Exception ex)
            {
                throw new Exception($"Failed to delete ${t.name} with id {id}: {ex.Message}");
            }
        }

        // GET /${t.name}s/search?q={query} - Search ${t.name}s
        public async Task<List<${className}>> Search${className}sAsync(string query)
        {
            try
            {
                return await _repository.SearchAsync(query);
            }
            catch (Exception ex)
            {
                throw new Exception($"Failed to search ${t.name}s: {ex.Message}");
            }
        }

        // GET /${t.name}s/count - Get total count
        public async Task<long> Get${className}CountAsync()
        {
            try
            {
                return await _repository.CountAsync();
            }
            catch (Exception ex)
            {
                throw new Exception($"Failed to get ${t.name} count: {ex.Message}");
            }
        }

        // PATCH /${t.name}s/{id}/status - Update specific field (example)
        public async Task<${className}> Update${className}StatusAsync(${primaryKeyType} id, string status)
        {
            try
            {
                var existing = await _repository.FindByIdAsync(id);
                if (existing == null)
                {
                    throw new Exception($"${t.name} with id {id} not found");
                }

                // This would need to be adapted based on your actual status field
                var updated = existing.CopyWith(new Dictionary<string, object> { /* { "status", status } */ });
                return await _repository.UpdateAsync(updated.ToJSON());
            }
            catch (Exception ex)
            {
                throw new Exception($"Failed to update ${t.name} status: {ex.Message}");
            }
        }
    }
}`;
}

function generateCSharpValidationLogic(t: Table): string {
  const requiredFields = t.columns.filter(col => !col.isPrimary && col.name !== 'created_at' && col.name !== 'updated_at');
  
  if (requiredFields.length === 0) {
    return '                // No validation needed';
  }

  let validation = '';
  for (const field of requiredFields) {
    const fieldName = field.name;
    validation += `
                if (!${toCamel(t.name)}Data.ContainsKey("${fieldName}") || ${toCamel(t.name)}Data["${fieldName}"] == null)
                {
                    throw new Exception("${fieldName} is required");
                }`;
  }
  
  return validation;
}
