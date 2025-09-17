/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates Python controller classes from SQL table definitions
 * with FastAPI framework and async/await patterns.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";

export function generatePythonController(t: Table): string {
  const className = toPascal(t.name);
  const repositoryName = `${className}Repository`;
  const primaryKeyField = t.columns.find(col => col.isPrimary)?.name || 'id';
  const primaryKeyType = t.columns.find(col => col.isPrimary)?.protoType === 'int32' ? 'int' : 'str';

  return `from typing import List, Optional
from .models.${t.name} import ${className}
from .repositories.${t.name} import ${repositoryName}

class ${className}Controller:
    def __init__(self, repository: ${repositoryName}):
        self.repository = repository

    # GET /${t.name}s - Get all ${t.name}s
    async def get_all_${t.name}s(self) -> List[${className}]:
        try:
            return await self.repository.find_all()
        except Exception as e:
            raise Exception(f"Failed to fetch ${t.name}s: {e}")

    # GET /${t.name}s/{id} - Get ${t.name} by ID
    async def get_${t.name}_by_id(self, id: ${primaryKeyType}) -> Optional[${className}]:
        try:
            return await self.repository.find_by_id(id)
        except Exception as e:
            raise Exception(f"Failed to fetch ${t.name} with id {id}: {e}")

    # POST /${t.name}s - Create new ${t.name}
    async def create_${t.name}(self, ${toCamel(t.name)}_data: dict) -> ${className}:
        try:
            # Validate required fields
            ${generatePythonValidationLogic(t)}
            
            return await self.repository.create(${toCamel(t.name)}_data)
        except Exception as e:
            raise Exception(f"Failed to create ${t.name}: {e}")

    # PUT /${t.name}s/{id} - Update ${t.name}
    async def update_${t.name}(self, id: ${primaryKeyType}, ${toCamel(t.name)}_data: dict) -> ${className}:
        try:
            # Check if exists
            existing = await self.repository.find_by_id(id)
            if not existing:
                raise Exception(f"${t.name} with id {id} not found")

            # Update the ID to match the path parameter
            ${toCamel(t.name)}_data['${primaryKeyField}'] = id
            
            return await self.repository.update(${toCamel(t.name)}_data)
        except Exception as e:
            raise Exception(f"Failed to update ${t.name} with id {id}: {e}")

    # DELETE /${t.name}s/{id} - Delete ${t.name}
    async def delete_${t.name}(self, id: ${primaryKeyType}) -> bool:
        try:
            existing = await self.repository.find_by_id(id)
            if not existing:
                raise Exception(f"${t.name} with id {id} not found")

            return await self.repository.delete(id)
        except Exception as e:
            raise Exception(f"Failed to delete ${t.name} with id {id}: {e}")

    # GET /${t.name}s/search?q={query} - Search ${t.name}s
    async def search_${t.name}s(self, query: str) -> List[${className}]:
        try:
            return await self.repository.search(query)
        except Exception as e:
            raise Exception(f"Failed to search ${t.name}s: {e}")

    # GET /${t.name}s/count - Get total count
    async def get_${t.name}_count(self) -> int:
        try:
            return await self.repository.count()
        except Exception as e:
            raise Exception(f"Failed to get ${t.name} count: {e}")

    # PATCH /${t.name}s/{id}/status - Update specific field (example)
    async def update_${t.name}_status(self, id: ${primaryKeyType}, status: str) -> ${className}:
        try:
            existing = await self.repository.find_by_id(id)
            if not existing:
                raise Exception(f"${t.name} with id {id} not found")

            # This would need to be adapted based on your actual status field
            updated = existing.copy_with(/* status=status */)
            return await self.repository.update(updated.to_json())
        except Exception as e:
            raise Exception(f"Failed to update ${t.name} status: {e}")
`;
}

function generatePythonValidationLogic(t: Table): string {
  const requiredFields = t.columns.filter(col => !col.isPrimary && col.name !== 'created_at' && col.name !== 'updated_at');
  
  if (requiredFields.length === 0) {
    return '            # No validation needed';
  }

  let validation = '';
  for (const field of requiredFields) {
    const fieldName = field.name;
    validation += `
            if '${fieldName}' not in ${toCamel(t.name)}_data or ${toCamel(t.name)}_data['${fieldName}'] is None:
                raise Exception('${fieldName} is required')`;
  }
  
  return validation;
}
