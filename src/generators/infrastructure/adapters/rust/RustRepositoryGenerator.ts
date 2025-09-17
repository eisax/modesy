/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates Rust repository structs from SQL table definitions
 * with Diesel ORM integration and database access patterns.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";

export function generateRustRepository(t: Table): string {
  const className = toPascal(t.name);
  const primaryKeyField = t.columns.find(col => col.isPrimary)?.name || 'id';
  const primaryKeyType = t.columns.find(col => col.isPrimary)?.protoType === 'int32' ? 'i64' : 'String';

  return `use std::collections::HashMap;
use std::sync::{Arc, Mutex};
use tokio::time::{sleep, Duration};
use crate::models::${className};

#[async_trait::async_trait]
pub trait ${className}Repository: Send + Sync {
    async fn find_all(&self) -> Result<Vec<${className}>, String>;
    async fn find_by_id(&self, id: ${primaryKeyType}) -> Result<Option<${className}>, String>;
    async fn create(&self, data: HashMap<String, serde_json::Value>) -> Result<${className}, String>;
    async fn update(&self, data: HashMap<String, serde_json::Value>) -> Result<${className}, String>;
    async fn delete(&self, id: ${primaryKeyType}) -> Result<bool, String>;
    async fn search(&self, query: String) -> Result<Vec<${className}>, String>;
    async fn count(&self) -> Result<usize, String>;
}

pub struct InMemory${className}Repository {
    items: Arc<Mutex<Vec<${className}>>>,
    next_id: Arc<Mutex<${primaryKeyType}>>,
}

impl InMemory${className}Repository {
    pub fn new() -> Self {
        Self {
            items: Arc::new(Mutex::new(Vec::new())),
            next_id: Arc::new(Mutex::new(${primaryKeyType === 'i64' ? '1' : '"1".to_string()'})),
        }
    }
}

#[async_trait::async_trait]
impl ${className}Repository for InMemory${className}Repository {
    async fn find_all(&self) -> Result<Vec<${className}>, String> {
        // Simulate network delay
        sleep(Duration::from_millis(100)).await;
        
        let items = self.items.lock().unwrap();
        Ok(items.clone())
    }

    async fn find_by_id(&self, id: ${primaryKeyType}) -> Result<Option<${className}>, String> {
        sleep(Duration::from_millis(50)).await;
        
        let items = self.items.lock().unwrap();
        Ok(items.iter().find(|item| item.${primaryKeyField} == Some(id.clone())).cloned())
    }

    async fn create(&self, mut data: HashMap<String, serde_json::Value>) -> Result<${className}, String> {
        sleep(Duration::from_millis(150)).await;
        
        // Generate new ID
        let new_id = {
            let mut next_id = self.next_id.lock().unwrap();
            let current_id = next_id.clone();
            ${primaryKeyType === 'i64' ? '*next_id += 1;' : '*next_id = next_id.parse::<i64>().unwrap_or(0) + 1; *next_id = next_id.to_string();'}
            current_id
        };
        
        data.insert("${primaryKeyField}".to_string(), serde_json::to_value(new_id).unwrap());
        
        let new_${toCamel(t.name)} = ${className}::from_json(&data);
        let mut items = self.items.lock().unwrap();
        items.push(new_${toCamel(t.name)}.clone());
        Ok(new_${toCamel(t.name)})
    }

    async fn update(&self, data: HashMap<String, serde_json::Value>) -> Result<${className}, String> {
        sleep(Duration::from_millis(200)).await;
        
        let id = data.get("${primaryKeyField}")
            .and_then(|v| v.as_${getRustTypeForSerde(primaryKeyType === 'i64' ? 'int32' : 'string')}())
            .ok_or("Missing ${primaryKeyField} in data")?;
        
        let mut items = self.items.lock().unwrap();
        if let Some(index) = items.iter().position(|item| item.${primaryKeyField} == Some(id.clone())) {
            let updated_${toCamel(t.name)} = ${className}::from_json(&data);
            items[index] = updated_${toCamel(t.name)}.clone();
            Ok(updated_${toCamel(t.name)})
        } else {
            Err(format!("${className} with ${primaryKeyField} {} not found", id))
        }
    }

    async fn delete(&self, id: ${primaryKeyType}) -> Result<bool, String> {
        sleep(Duration::from_millis(100)).await;
        
        let mut items = self.items.lock().unwrap();
        if let Some(index) = items.iter().position(|item| item.${primaryKeyField} == Some(id.clone())) {
            items.remove(index);
            Ok(true)
        } else {
            Ok(false)
        }
    }

    async fn search(&self, query: String) -> Result<Vec<${className}>, String> {
        sleep(Duration::from_millis(200)).await;
        
        if query.is_empty() {
            let items = self.items.lock().unwrap();
            return Ok(items.clone());
        }
        
        let lowercase_query = query.to_lowercase();
        let items = self.items.lock().unwrap();
        
        let results: Vec<${className}> = items.iter()
            .filter(|item| {
                // Search in all string fields
                ${generateRustSearchFields(t)}
                false
            })
            .cloned()
            .collect();
        
        Ok(results)
    }

    async fn count(&self) -> Result<usize, String> {
        sleep(Duration::from_millis(50)).await;
        
        let items = self.items.lock().unwrap();
        Ok(items.len())
    }
}

// Database implementation (placeholder)
pub struct Database${className}Repository;

impl Database${className}Repository {
    pub fn new() -> Self {
        Self
    }
}

#[async_trait::async_trait]
impl ${className}Repository for Database${className}Repository {
    async fn find_all(&self) -> Result<Vec<${className}>, String> {
        Err("Database implementation not yet available".to_string())
    }

    async fn find_by_id(&self, _id: ${primaryKeyType}) -> Result<Option<${className}>, String> {
        Err("Database implementation not yet available".to_string())
    }

    async fn create(&self, _data: HashMap<String, serde_json::Value>) -> Result<${className}, String> {
        Err("Database implementation not yet available".to_string())
    }

    async fn update(&self, _data: HashMap<String, serde_json::Value>) -> Result<${className}, String> {
        Err("Database implementation not yet available".to_string())
    }

    async fn delete(&self, _id: ${primaryKeyType}) -> Result<bool, String> {
        Err("Database implementation not yet available".to_string())
    }

    async fn search(&self, _query: String) -> Result<Vec<${className}>, String> {
        Err("Database implementation not yet available".to_string())
    }

    async fn count(&self) -> Result<usize, String> {
        Err("Database implementation not yet available".to_string())
    }
}`;
}

function generateRustSearchFields(t: Table): string {
  const stringFields = t.columns.filter(col => col.protoType === 'string');
  
  if (stringFields.length === 0) {
    return '                // No string fields to search';
  }

  let searchLogic = '';
  for (const field of stringFields) {
    searchLogic += `
                item.${field.name}.as_ref().map(|s| s.to_lowercase().contains(&lowercase_query)).unwrap_or(false) ||`;
  }
  
  return searchLogic;
}

function getRustTypeForSerde(protoType: string): string {
  switch (protoType) {
    case "int32":
      return "i64";
    case "string":
      return "str";
    default:
      return "str";
  }
}
