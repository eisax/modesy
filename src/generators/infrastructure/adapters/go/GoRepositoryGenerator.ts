/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates Go repository structs from SQL table definitions
 * with GORM integration and database access patterns.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";

export function generateGoRepository(t: Table): string {
  const className = toPascal(t.name);
  const primaryKeyField = t.columns.find(col => col.isPrimary)?.name || 'id';
  const primaryKeyType = t.columns.find(col => col.isPrimary)?.protoType === 'int32' ? 'int64' : 'string';

  return `package repositories

import (
    "context"
    "fmt"
    "strings"
    "sync"
    "time"
    "../models"
)

type ${className}Repository interface {
    FindAll(ctx context.Context) ([]*models.${className}, error)
    FindById(ctx context.Context, id ${primaryKeyType}) (*models.${className}, error)
    Create(ctx context.Context, data map[string]interface{}) (*models.${className}, error)
    Update(ctx context.Context, data map[string]interface{}) (*models.${className}, error)
    Delete(ctx context.Context, id ${primaryKeyType}) (bool, error)
    Search(ctx context.Context, query string) ([]*models.${className}, error)
    Count(ctx context.Context) (int64, error)
}

type InMemory${className}Repository struct {
    items   []*models.${className}
    nextId  ${primaryKeyType}
    mutex   sync.RWMutex
}

func NewInMemory${className}Repository() *InMemory${className}Repository {
    return &InMemory${className}Repository{
        items:  make([]*models.${className}, 0),
        nextId: ${primaryKeyType === 'int64' ? '1' : '"1"'},
    }
}

func (r *InMemory${className}Repository) FindAll(ctx context.Context) ([]*models.${className}, error) {
    // Simulate network delay
    time.Sleep(100 * time.Millisecond)
    
    r.mutex.RLock()
    defer r.mutex.RUnlock()
    
    result := make([]*models.${className}, len(r.items))
    copy(result, r.items)
    return result, nil
}

func (r *InMemory${className}Repository) FindById(ctx context.Context, id ${primaryKeyType}) (*models.${className}, error) {
    time.Sleep(50 * time.Millisecond)
    
    r.mutex.RLock()
    defer r.mutex.RUnlock()
    
    for _, item := range r.items {
        if item.${toPascal(primaryKeyField)} == id {
            return item, nil
        }
    }
    return nil, nil
}

func (r *InMemory${className}Repository) Create(ctx context.Context, data map[string]interface{}) (*models.${className}, error) {
    time.Sleep(150 * time.Millisecond)
    
    r.mutex.Lock()
    defer r.mutex.Unlock()
    
    // Generate new ID
    newId := r.generateId()
    data["${primaryKeyField}"] = newId
    
    new${className}, err := models.${className}FromJSON(data)
    if err != nil {
        return nil, fmt.Errorf("failed to create ${className} from data: %w", err)
    }
    
    r.items = append(r.items, new${className})
    return new${className}, nil
}

func (r *InMemory${className}Repository) Update(ctx context.Context, data map[string]interface{}) (*models.${className}, error) {
    time.Sleep(200 * time.Millisecond)
    
    r.mutex.Lock()
    defer r.mutex.Unlock()
    
    id := data["${primaryKeyField}"].(${primaryKeyType})
    for i, item := range r.items {
        if item.${toPascal(primaryKeyField)} == id {
            updated${className}, err := models.${className}FromJSON(data)
            if err != nil {
                return nil, fmt.Errorf("failed to create ${className} from data: %w", err)
            }
            r.items[i] = updated${className}
            return updated${className}, nil
        }
    }
    return nil, fmt.Errorf("${className} with ${primaryKeyField} %v not found", id)
}

func (r *InMemory${className}Repository) Delete(ctx context.Context, id ${primaryKeyType}) (bool, error) {
    time.Sleep(100 * time.Millisecond)
    
    r.mutex.Lock()
    defer r.mutex.Unlock()
    
    for i, item := range r.items {
        if item.${toPascal(primaryKeyField)} == id {
            r.items = append(r.items[:i], r.items[i+1:]...)
            return true, nil
        }
    }
    return false, nil
}

func (r *InMemory${className}Repository) Search(ctx context.Context, query string) ([]*models.${className}, error) {
    time.Sleep(200 * time.Millisecond)
    
    r.mutex.RLock()
    defer r.mutex.RUnlock()
    
    if query == "" {
        result := make([]*models.${className}, len(r.items))
        copy(result, r.items)
        return result, nil
    }
    
    lowercaseQuery := strings.ToLower(query)
    var results []*models.${className}
    
    for _, item := range r.items {
        // Search in all string fields
        ${generateGoSearchFields(t)}
    }
    
    return results, nil
}

func (r *InMemory${className}Repository) Count(ctx context.Context) (int64, error) {
    time.Sleep(50 * time.Millisecond)
    
    r.mutex.RLock()
    defer r.mutex.RUnlock()
    
    return int64(len(r.items)), nil
}

func (r *InMemory${className}Repository) generateId() ${primaryKeyType} {
    ${primaryKeyType === 'int64' ? 'r.nextId++; return r.nextId - 1' : 'r.nextId = fmt.Sprintf("%d", r.nextId); r.nextId++; return r.nextId'};
}

// Database implementation (placeholder)
type Database${className}Repository struct {
    // This would contain actual database operations
    // For now, it's just a placeholder that returns not implemented errors
}

func NewDatabase${className}Repository() *Database${className}Repository {
    return &Database${className}Repository{}
}

func (r *Database${className}Repository) FindAll(ctx context.Context) ([]*models.${className}, error) {
    return nil, fmt.Errorf("database implementation not yet available")
}

func (r *Database${className}Repository) FindById(ctx context.Context, id ${primaryKeyType}) (*models.${className}, error) {
    return nil, fmt.Errorf("database implementation not yet available")
}

func (r *Database${className}Repository) Create(ctx context.Context, data map[string]interface{}) (*models.${className}, error) {
    return nil, fmt.Errorf("database implementation not yet available")
}

func (r *Database${className}Repository) Update(ctx context.Context, data map[string]interface{}) (*models.${className}, error) {
    return nil, fmt.Errorf("database implementation not yet available")
}

func (r *Database${className}Repository) Delete(ctx context.Context, id ${primaryKeyType}) (bool, error) {
    return false, fmt.Errorf("database implementation not yet available")
}

func (r *Database${className}Repository) Search(ctx context.Context, query string) ([]*models.${className}, error) {
    return nil, fmt.Errorf("database implementation not yet available")
}

func (r *Database${className}Repository) Count(ctx context.Context) (int64, error) {
    return 0, fmt.Errorf("database implementation not yet available")
}`;
}

function generateGoSearchFields(t: Table): string {
  const stringFields = t.columns.filter(col => col.protoType === 'string');
  
  if (stringFields.length === 0) {
    return '        // No string fields to search';
  }

  let searchLogic = '';
  for (const field of stringFields) {
    searchLogic += `
        if item.${toPascal(field.name)} != nil && strings.Contains(strings.ToLower(*item.${toPascal(field.name)}), lowercaseQuery) {
            results = append(results, item)
            continue
        }`;
  }
  
  return searchLogic;
}
