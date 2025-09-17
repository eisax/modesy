/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates Rust controller handlers from SQL table definitions
 * with Actix-web framework and async/await patterns.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";

export function generateRustController(t: Table): string {
  const className = toPascal(t.name);
  const repositoryName = `${className}Repository`;
  const primaryKeyField = t.columns.find(col => col.isPrimary)?.name || 'id';
  const primaryKeyType = t.columns.find(col => col.isPrimary)?.protoType === 'int32' ? 'i64' : 'String';

  return `use std::collections::HashMap;
use crate::models::${className};
use crate::repositories::${repositoryName};

pub struct ${className}Controller {
    repository: Box<dyn ${repositoryName}>,
}

impl ${className}Controller {
    pub fn new(repository: Box<dyn ${repositoryName}>) -> Self {
        Self { repository }
    }

    // GET /${t.name}s - Get all ${t.name}s
    pub async fn get_all_${t.name}s(&self) -> Result<Vec<${className}>, String> {
        match self.repository.find_all().await {
            Ok(items) => Ok(items),
            Err(e) => Err(format!("Failed to fetch ${t.name}s: {}", e)),
        }
    }

    // GET /${t.name}s/{id} - Get ${t.name} by ID
    pub async fn get_${t.name}_by_id(&self, id: ${primaryKeyType}) -> Result<Option<${className}>, String> {
        match self.repository.find_by_id(id).await {
            Ok(item) => Ok(item),
            Err(e) => Err(format!("Failed to fetch ${t.name} with id {}: {}", id, e)),
        }
    }

    // POST /${t.name}s - Create new ${t.name}
    pub async fn create_${t.name}(&self, ${toCamel(t.name)}_data: HashMap<String, serde_json::Value>) -> Result<${className}, String> {
        // Validate required fields
        ${generateRustValidationLogic(t)}
        
        match self.repository.create(${toCamel(t.name)}_data).await {
            Ok(item) => Ok(item),
            Err(e) => Err(format!("Failed to create ${t.name}: {}", e)),
        }
    }

    // PUT /${t.name}s/{id} - Update ${t.name}
    pub async fn update_${t.name}(&self, id: ${primaryKeyType}, mut ${toCamel(t.name)}_data: HashMap<String, serde_json::Value>) -> Result<${className}, String> {
        // Check if exists
        match self.repository.find_by_id(id.clone()).await {
            Ok(Some(_)) => {
                // Update the ID to match the path parameter
                ${toCamel(t.name)}_data.insert("${primaryKeyField}".to_string(), serde_json::to_value(id).unwrap());
                
                match self.repository.update(${toCamel(t.name)}_data).await {
                    Ok(item) => Ok(item),
                    Err(e) => Err(format!("Failed to update ${t.name} with id {}: {}", id, e)),
                }
            }
            Ok(None) => Err(format!("${t.name} with id {} not found", id)),
            Err(e) => Err(format!("Failed to check if ${t.name} exists: {}", e)),
        }
    }

    // DELETE /${t.name}s/{id} - Delete ${t.name}
    pub async fn delete_${t.name}(&self, id: ${primaryKeyType}) -> Result<bool, String> {
        // Check if exists
        match self.repository.find_by_id(id.clone()).await {
            Ok(Some(_)) => {
                match self.repository.delete(id).await {
                    Ok(success) => Ok(success),
                    Err(e) => Err(format!("Failed to delete ${t.name} with id {}: {}", id, e)),
                }
            }
            Ok(None) => Err(format!("${t.name} with id {} not found", id)),
            Err(e) => Err(format!("Failed to check if ${t.name} exists: {}", e)),
        }
    }

    // GET /${t.name}s/search?q={query} - Search ${t.name}s
    pub async fn search_${t.name}s(&self, query: String) -> Result<Vec<${className}>, String> {
        match self.repository.search(query).await {
            Ok(items) => Ok(items),
            Err(e) => Err(format!("Failed to search ${t.name}s: {}", e)),
        }
    }

    // GET /${t.name}s/count - Get total count
    pub async fn get_${t.name}_count(&self) -> Result<usize, String> {
        match self.repository.count().await {
            Ok(count) => Ok(count),
            Err(e) => Err(format!("Failed to get ${t.name} count: {}", e)),
        }
    }

    // PATCH /${t.name}s/{id}/status - Update specific field (example)
    pub async fn update_${t.name}_status(&self, id: ${primaryKeyType}, status: String) -> Result<${className}, String> {
        match self.repository.find_by_id(id.clone()).await {
            Ok(Some(existing)) => {
                // This would need to be adapted based on your actual status field
                let mut updates = HashMap::new();
                // updates.insert("status".to_string(), serde_json::to_value(status).unwrap());
                let updated = existing.copy_with(&updates);
                
                match self.repository.update(updated.to_json()).await {
                    Ok(item) => Ok(item),
                    Err(e) => Err(format!("Failed to update ${t.name} status: {}", e)),
                }
            }
            Ok(None) => Err(format!("${t.name} with id {} not found", id)),
            Err(e) => Err(format!("Failed to check if ${t.name} exists: {}", e)),
        }
    }
}`;
}

function generateRustValidationLogic(t: Table): string {
  const requiredFields = t.columns.filter(col => !col.isPrimary && col.name !== 'created_at' && col.name !== 'updated_at');
  
  if (requiredFields.length === 0) {
    return '        // No validation needed';
  }

  let validation = '';
  for (const field of requiredFields) {
    const fieldName = field.name;
    validation += `
        if !${toCamel(t.name)}_data.contains_key("${fieldName}") || ${toCamel(t.name)}_data["${fieldName}"].is_null() {
            return Err(format!("${fieldName} is required"));
        }`;
  }
  
  return validation;
}
