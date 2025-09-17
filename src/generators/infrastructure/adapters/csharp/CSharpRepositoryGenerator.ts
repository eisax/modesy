/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates C# repository classes from SQL table definitions
 * with Entity Framework Core integration and generic repository pattern.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";

export function generateCSharpRepository(t: Table): string {
  const className = toPascal(t.name);
  const primaryKeyField = t.columns.find(col => col.isPrimary)?.name || 'id';
  const primaryKeyType = t.columns.find(col => col.isPrimary)?.protoType === 'int32' ? 'long' : 'string';

  return `using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Example.Models;

namespace Example.Repositories
{
    public interface ${className}Repository
    {
        Task<List<${className}>> FindAllAsync();
        Task<${className}> FindByIdAsync(${primaryKeyType} id);
        Task<${className}> CreateAsync(Dictionary<string, object> data);
        Task<${className}> UpdateAsync(Dictionary<string, object> data);
        Task<bool> DeleteAsync(${primaryKeyType} id);
        Task<List<${className}>> SearchAsync(string query);
        Task<long> CountAsync();
    }

    public class InMemory${className}Repository : ${className}Repository
    {
        private readonly List<${className}> _items = new List<${className}>();
        private ${primaryKeyType} _nextId = ${primaryKeyType === 'long' ? '1' : '"1"'};

        public async Task<List<${className}>> FindAllAsync()
        {
            // Simulate network delay
            await Task.Delay(100);
            return _items.ToList();
        }

        public async Task<${className}> FindByIdAsync(${primaryKeyType} id)
        {
            await Task.Delay(50);
            return _items.FirstOrDefault(item => item.${toPascal(primaryKeyField)} == id);
        }

        public async Task<${className}> CreateAsync(Dictionary<string, object> data)
        {
            await Task.Delay(150);
            
            // Generate new ID
            var newId = GenerateId();
            data["${primaryKeyField}"] = newId;
            
            var new${className} = ${className}.FromJSON(data);
            _items.Add(new${className});
            return new${className};
        }

        public async Task<${className}> UpdateAsync(Dictionary<string, object> data)
        {
            await Task.Delay(200);
            
            var id = (${primaryKeyType}) data["${primaryKeyField}"];
            var existing = _items.FirstOrDefault(item => item.${toPascal(primaryKeyField)} == id);
            if (existing == null)
            {
                throw new Exception($"${className} with ${primaryKeyField} {id} not found");
            }
            
            var updated${className} = ${className}.FromJSON(data);
            var index = _items.IndexOf(existing);
            _items[index] = updated${className};
            return updated${className};
        }

        public async Task<bool> DeleteAsync(${primaryKeyType} id)
        {
            await Task.Delay(100);
            
            var item = _items.FirstOrDefault(x => x.${toPascal(primaryKeyField)} == id);
            if (item == null)
            {
                return false;
            }
            
            _items.Remove(item);
            return true;
        }

        public async Task<List<${className}>> SearchAsync(string query)
        {
            await Task.Delay(200);
            
            if (string.IsNullOrEmpty(query))
                return _items.ToList();
            
            var lowercaseQuery = query.ToLower();
            return _items.Where(item =>
            {
                // Search in all string fields
                ${generateCSharpSearchFields(t)}
                return false;
            }).ToList();
        }

        public async Task<long> CountAsync()
        {
            await Task.Delay(50);
            return _items.Count;
        }

        private ${primaryKeyType} GenerateId()
        {
            ${primaryKeyType === 'long' ? 'return _nextId++;' : 'return (_nextId++).ToString();'}
        }
    }

    // Database implementation (placeholder)
    public class Database${className}Repository : ${className}Repository
    {
        // This would contain actual database operations
        // For now, it's just a placeholder that throws not implemented errors
        
        public async Task<List<${className}>> FindAllAsync()
        {
            throw new NotImplementedException("Database implementation not yet available");
        }

        public async Task<${className}> FindByIdAsync(${primaryKeyType} id)
        {
            throw new NotImplementedException("Database implementation not yet available");
        }

        public async Task<${className}> CreateAsync(Dictionary<string, object> data)
        {
            throw new NotImplementedException("Database implementation not yet available");
        }

        public async Task<${className}> UpdateAsync(Dictionary<string, object> data)
        {
            throw new NotImplementedException("Database implementation not yet available");
        }

        public async Task<bool> DeleteAsync(${primaryKeyType} id)
        {
            throw new NotImplementedException("Database implementation not yet available");
        }

        public async Task<List<${className}>> SearchAsync(string query)
        {
            throw new NotImplementedException("Database implementation not yet available");
        }

        public async Task<long> CountAsync()
        {
            throw new NotImplementedException("Database implementation not yet available");
        }
    }
}`;
}

function generateCSharpSearchFields(t: Table): string {
  const stringFields = t.columns.filter(col => col.protoType === 'string');
  
  if (stringFields.length === 0) {
    return '                // No string fields to search';
  }

  let searchLogic = '';
  for (const field of stringFields) {
    searchLogic += `
                item.${toPascal(field.name)}?.ToLower().Contains(lowercaseQuery) == true ||`;
  }
  
  return searchLogic;
}
