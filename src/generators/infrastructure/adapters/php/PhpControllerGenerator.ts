/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates PHP controller classes from SQL table definitions
 * with Laravel framework and REST API endpoints.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";

export function generatePHPController(t: Table): string {
  const className = toPascal(t.name);
  const repositoryName = `${className}Repository`;
  const primaryKeyField = t.columns.find(col => col.isPrimary)?.name || 'id';
  const primaryKeyType = t.columns.find(col => col.isPrimary)?.protoType === 'int32' ? 'int' : 'string';

  return `<?php

namespace App\\Controllers;

use App\\Models\\${className};
use App\\Repositories\\${repositoryName};

class ${className}Controller
{
    private ${repositoryName} $repository;

    public function __construct(${repositoryName} $repository)
    {
        $this->repository = $repository;
    }

    // GET /${t.name}s - Get all ${t.name}s
    public function getAll${className}s(): array
    {
        try {
            return $this->repository->findAll();
        } catch (Exception $e) {
            throw new Exception("Failed to fetch ${t.name}s: " . $e->getMessage());
        }
    }

    // GET /${t.name}s/{id} - Get ${t.name} by ID
    public function get${className}ById(${primaryKeyType} $id): ?${className}
    {
        try {
            return $this->repository->findById($id);
        } catch (Exception $e) {
            throw new Exception("Failed to fetch ${t.name} with id $id: " . $e->getMessage());
        }
    }

    // POST /${t.name}s - Create new ${t.name}
    public function create${className}(array $${toCamel(t.name)}Data): ${className}
    {
        try {
            // Validate required fields
            ${generatePHPValidationLogic(t)}
            
            return $this->repository->create($${toCamel(t.name)}Data);
        } catch (Exception $e) {
            throw new Exception("Failed to create ${t.name}: " . $e->getMessage());
        }
    }

    // PUT /${t.name}s/{id} - Update ${t.name}
    public function update${className}(${primaryKeyType} $id, array $${toCamel(t.name)}Data): ${className}
    {
        try {
            // Check if exists
            $existing = $this->repository->findById($id);
            if ($existing === null) {
                throw new Exception("${t.name} with id $id not found");
            }

            // Update the ID to match the path parameter
            $${toCamel(t.name)}Data['${primaryKeyField}'] = $id;
            
            return $this->repository->update($${toCamel(t.name)}Data);
        } catch (Exception $e) {
            throw new Exception("Failed to update ${t.name} with id $id: " . $e->getMessage());
        }
    }

    // DELETE /${t.name}s/{id} - Delete ${t.name}
    public function delete${className}(${primaryKeyType} $id): bool
    {
        try {
            $existing = $this->repository->findById($id);
            if ($existing === null) {
                throw new Exception("${t.name} with id $id not found");
            }

            return $this->repository->delete($id);
        } catch (Exception $e) {
            throw new Exception("Failed to delete ${t.name} with id $id: " . $e->getMessage());
        }
    }

    // GET /${t.name}s/search?q={query} - Search ${t.name}s
    public function search${className}s(string $query): array
    {
        try {
            return $this->repository->search($query);
        } catch (Exception $e) {
            throw new Exception("Failed to search ${t.name}s: " . $e->getMessage());
        }
    }

    // GET /${t.name}s/count - Get total count
    public function get${className}Count(): int
    {
        try {
            return $this->repository->count();
        } catch (Exception $e) {
            throw new Exception("Failed to get ${t.name} count: " . $e->getMessage());
        }
    }

    // PATCH /${t.name}s/{id}/status - Update specific field (example)
    public function update${className}Status(${primaryKeyType} $id, string $status): ${className}
    {
        try {
            $existing = $this->repository->findById($id);
            if ($existing === null) {
                throw new Exception("${t.name} with id $id not found");
            }

            // This would need to be adapted based on your actual status field
            $updated = $existing->copyWith(/* ['status' => $status] */ []);
            return $this->repository->update($updated->toJSON());
        } catch (Exception $e) {
            throw new Exception("Failed to update ${t.name} status: " . $e->getMessage());
        }
    }
}`;
}

function generatePHPValidationLogic(t: Table): string {
  const requiredFields = t.columns.filter(col => !col.isPrimary && col.name !== 'created_at' && col.name !== 'updated_at');
  
  if (requiredFields.length === 0) {
    return '            // No validation needed';
  }

  let validation = '';
  for (const field of requiredFields) {
    const fieldName = field.name;
    validation += `
            if (!isset($${toCamel(t.name)}Data['${fieldName}']) || $${toCamel(t.name)}Data['${fieldName}'] === null) {
                throw new Exception('${fieldName} is required');
            }`;
  }
  
  return validation;
}
