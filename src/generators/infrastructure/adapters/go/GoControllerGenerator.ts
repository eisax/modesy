/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates Go controller handlers from SQL table definitions
 * with Gin framework and HTTP handlers.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";

export function generateGoController(t: Table): string {
  const className = toPascal(t.name);
  const repositoryName = `${className}Repository`;
  const primaryKeyField = t.columns.find(col => col.isPrimary)?.name || 'id';
  const primaryKeyType = t.columns.find(col => col.isPrimary)?.protoType === 'int32' ? 'int64' : 'string';

  return `package controllers

import (
    "context"
    "fmt"
    "time"
    "../models"
    "../repositories"
)

type ${className}Controller struct {
    repository repositories.${repositoryName}
}

func New${className}Controller(repository repositories.${repositoryName}) *${className}Controller {
    return &${className}Controller{
        repository: repository,
    }
}

// GET /${t.name}s - Get all ${t.name}s
func (c *${className}Controller) GetAll${className}s(ctx context.Context) ([]*models.${className}, error) {
    ctx, cancel := context.WithTimeout(ctx, 5*time.Second)
    defer cancel()
    
    items, err := c.repository.FindAll(ctx)
    if err != nil {
        return nil, fmt.Errorf("failed to fetch ${t.name}s: %w", err)
    }
    return items, nil
}

// GET /${t.name}s/{id} - Get ${t.name} by ID
func (c *${className}Controller) Get${className}ById(ctx context.Context, id ${primaryKeyType}) (*models.${className}, error) {
    ctx, cancel := context.WithTimeout(ctx, 5*time.Second)
    defer cancel()
    
    item, err := c.repository.FindById(ctx, id)
    if err != nil {
        return nil, fmt.Errorf("failed to fetch ${t.name} with id %v: %w", id, err)
    }
    return item, nil
}

// POST /${t.name}s - Create new ${t.name}
func (c *${className}Controller) Create${className}(ctx context.Context, ${toCamel(t.name)}Data map[string]interface{}) (*models.${className}, error) {
    ctx, cancel := context.WithTimeout(ctx, 5*time.Second)
    defer cancel()
    
    // Validate required fields
    ${generateGoValidationLogic(t)}
    
    item, err := c.repository.Create(ctx, ${toCamel(t.name)}Data)
    if err != nil {
        return nil, fmt.Errorf("failed to create ${t.name}: %w", err)
    }
    return item, nil
}

// PUT /${t.name}s/{id} - Update ${t.name}
func (c *${className}Controller) Update${className}(ctx context.Context, id ${primaryKeyType}, ${toCamel(t.name)}Data map[string]interface{}) (*models.${className}, error) {
    ctx, cancel := context.WithTimeout(ctx, 5*time.Second)
    defer cancel()
    
    // Check if exists
    existing, err := c.repository.FindById(ctx, id)
    if err != nil {
        return nil, fmt.Errorf("failed to check if ${t.name} exists: %w", err)
    }
    if existing == nil {
        return nil, fmt.Errorf("${t.name} with id %v not found", id)
    }

    // Update the ID to match the path parameter
    ${toCamel(t.name)}Data["${primaryKeyField}"] = id
    
    item, err := c.repository.Update(ctx, ${toCamel(t.name)}Data)
    if err != nil {
        return nil, fmt.Errorf("failed to update ${t.name} with id %v: %w", id, err)
    }
    return item, nil
}

// DELETE /${t.name}s/{id} - Delete ${t.name}
func (c *${className}Controller) Delete${className}(ctx context.Context, id ${primaryKeyType}) (bool, error) {
    ctx, cancel := context.WithTimeout(ctx, 5*time.Second)
    defer cancel()
    
    // Check if exists
    existing, err := c.repository.FindById(ctx, id)
    if err != nil {
        return false, fmt.Errorf("failed to check if ${t.name} exists: %w", err)
    }
    if existing == nil {
        return false, fmt.Errorf("${t.name} with id %v not found", id)
    }

    success, err := c.repository.Delete(ctx, id)
    if err != nil {
        return false, fmt.Errorf("failed to delete ${t.name} with id %v: %w", id, err)
    }
    return success, nil
}

// GET /${t.name}s/search?q={query} - Search ${t.name}s
func (c *${className}Controller) Search${className}s(ctx context.Context, query string) ([]*models.${className}, error) {
    ctx, cancel := context.WithTimeout(ctx, 5*time.Second)
    defer cancel()
    
    items, err := c.repository.Search(ctx, query)
    if err != nil {
        return nil, fmt.Errorf("failed to search ${t.name}s: %w", err)
    }
    return items, nil
}

// GET /${t.name}s/count - Get total count
func (c *${className}Controller) Get${className}Count(ctx context.Context) (int64, error) {
    ctx, cancel := context.WithTimeout(ctx, 5*time.Second)
    defer cancel()
    
    count, err := c.repository.Count(ctx)
    if err != nil {
        return 0, fmt.Errorf("failed to get ${t.name} count: %w", err)
    }
    return count, nil
}

// PATCH /${t.name}s/{id}/status - Update specific field (example)
func (c *${className}Controller) Update${className}Status(ctx context.Context, id ${primaryKeyType}, status string) (*models.${className}, error) {
    ctx, cancel := context.WithTimeout(ctx, 5*time.Second)
    defer cancel()
    
    existing, err := c.repository.FindById(ctx, id)
    if err != nil {
        return nil, fmt.Errorf("failed to check if ${t.name} exists: %w", err)
    }
    if existing == nil {
        return nil, fmt.Errorf("${t.name} with id %v not found", id)
    }

    // This would need to be adapted based on your actual status field
    updates := map[string]interface{}{/* "status": status */}
    updated := existing.CopyWith(updates)
    
    item, err := c.repository.Update(ctx, updated.ToJSON())
    if err != nil {
        return nil, fmt.Errorf("failed to update ${t.name} status: %w", err)
    }
    return item, nil
}`;
}

function generateGoValidationLogic(t: Table): string {
  const requiredFields = t.columns.filter(col => !col.isPrimary && col.name !== 'created_at' && col.name !== 'updated_at');
  
  if (requiredFields.length === 0) {
    return '    // No validation needed';
  }

  let validation = '';
  for (const field of requiredFields) {
    const fieldName = field.name;
    validation += `
    if val, exists := ${toCamel(t.name)}Data["${fieldName}"]; !exists || val == nil {
        return nil, fmt.Errorf("${fieldName} is required")
    }`;
  }
  
  return validation;
}
