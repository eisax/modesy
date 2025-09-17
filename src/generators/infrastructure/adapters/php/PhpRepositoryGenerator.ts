/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates PHP repository classes from SQL table definitions
 * with Laravel Eloquent ORM and database access patterns.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";

export function generatePHPRepository(t: Table): string {
  const className = toPascal(t.name);
  const primaryKeyField = t.columns.find(col => col.isPrimary)?.name || 'id';
  const primaryKeyType = t.columns.find(col => col.isPrimary)?.protoType === 'int32' ? 'int' : 'string';

  return `<?php

namespace App\\Repositories;

use App\\Models\\${className};

interface ${className}Repository
{
    public function findAll(): array;
    public function findById(${primaryKeyType} $id): ?${className};
    public function create(array $data): ${className};
    public function update(array $data): ${className};
    public function delete(${primaryKeyType} $id): bool;
    public function search(string $query): array;
    public function count(): int;
}

class InMemory${className}Repository implements ${className}Repository
{
    private array $items = [];
    private ${primaryKeyType} $nextId = ${primaryKeyType === 'int' ? '1' : '"1"'};

    public function findAll(): array
    {
        // Simulate network delay
        usleep(100000); // 100ms
        return $this->items;
    }

    public function findById(${primaryKeyType} $id): ?${className}
    {
        usleep(50000); // 50ms
        
        foreach ($this->items as $item) {
            if ($item->get${toPascal(primaryKeyField)}() === $id) {
                return $item;
            }
        }
        return null;
    }

    public function create(array $data): ${className}
    {
        usleep(150000); // 150ms
        
        // Generate new ID
        $newId = $this->generateId();
        $data['${primaryKeyField}'] = $newId;
        
        $new${className} = ${className}::fromJSON($data);
        $this->items[] = $new${className};
        return $new${className};
    }

    public function update(array $data): ${className}
    {
        usleep(200000); // 200ms
        
        $id = $data['${primaryKeyField}'];
        foreach ($this->items as $index => $item) {
            if ($item->get${toPascal(primaryKeyField)}() === $id) {
                $updated${className} = ${className}::fromJSON($data);
                $this->items[$index] = $updated${className};
                return $updated${className};
            }
        }
        throw new Exception("${className} with ${primaryKeyField} $id not found");
    }

    public function delete(${primaryKeyType} $id): bool
    {
        usleep(100000); // 100ms
        
        foreach ($this->items as $index => $item) {
            if ($item->get${toPascal(primaryKeyField)}() === $id) {
                unset($this->items[$index]);
                $this->items = array_values($this->items); // Re-index array
                return true;
            }
        }
        return false;
    }

    public function search(string $query): array
    {
        usleep(200000); // 200ms
        
        if (empty($query)) {
            return $this->items;
        }
        
        $lowercaseQuery = strtolower($query);
        $results = [];
        
        foreach ($this->items as $item) {
            // Search in all string fields
            ${generatePHPSearchFields(t)}
        }
        
        return $results;
    }

    public function count(): int
    {
        usleep(50000); // 50ms
        return count($this->items);
    }

    private function generateId(): ${primaryKeyType}
    {
        ${primaryKeyType === 'int' ? 'return $this->nextId++;' : 'return (string) $this->nextId++;'}
    }
}

// Database implementation (placeholder)
class Database${className}Repository implements ${className}Repository
{
    // This would contain actual database operations
    // For now, it's just a placeholder that throws not implemented errors
    
    public function findAll(): array
    {
        throw new Exception("Database implementation not yet available");
    }

    public function findById(${primaryKeyType} $id): ?${className}
    {
        throw new Exception("Database implementation not yet available");
    }

    public function create(array $data): ${className}
    {
        throw new Exception("Database implementation not yet available");
    }

    public function update(array $data): ${className}
    {
        throw new Exception("Database implementation not yet available");
    }

    public function delete(${primaryKeyType} $id): bool
    {
        throw new Exception("Database implementation not yet available");
    }

    public function search(string $query): array
    {
        throw new Exception("Database implementation not yet available");
    }

    public function count(): int
    {
        throw new Exception("Database implementation not yet available");
    }
}`;
}

function generatePHPSearchFields(t: Table): string {
  const stringFields = t.columns.filter(col => col.protoType === 'string');
  
  if (stringFields.length === 0) {
    return '            // No string fields to search';
  }

  let searchLogic = '';
  for (const field of stringFields) {
    searchLogic += `
            if ($item->get${toPascal(field.name)}() !== null && strpos(strtolower($item->get${toPascal(field.name)}()), $lowercaseQuery) !== false) {
                $results[] = $item;
                continue;
            }`;
  }
  
  return searchLogic;
}
