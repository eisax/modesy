/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates Rust structs from SQL table definitions
 * with Serde serialization and Diesel ORM attributes.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";

export function generateRustModel(t: Table): string {
  const className = toPascal(t.name);
  
  let out = `use serde::{Deserialize, Serialize};
use std::collections::HashMap;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ${className} {\n`;
  t.columns.forEach(c => {
    const rustType = getRustType(c.protoType);
    const optional = c.isPrimary ? '' : 'Option<';
    const optionalEnd = c.isPrimary ? '' : '>';
    out += `    pub ${c.name}: ${optional}${rustType}${optionalEnd},\n`;
  });
  out += `}\n\n`;

  // fromJSON
  out += `impl ${className} {\n`;
  out += `    pub fn from_json(json: &HashMap<String, serde_json::Value>) -> Self {\n`;
  out += `        Self {\n`;
  t.columns.forEach((c, index) => {
    const comma = index < t.columns.length - 1 ? ',' : '';
    out += `            ${c.name}: json.get("${c.name}").and_then(|v| v.as_${getRustTypeForSerde(c.protoType)}())${comma}\n`;
  });
  out += `        }\n`;
  out += `    }\n\n`;

  // toJSON
  out += `    pub fn to_json(&self) -> HashMap<String, serde_json::Value> {\n`;
  out += `        let mut json = HashMap::new();\n`;
  t.columns.forEach(c => {
    out += `        json.insert("${c.name}".to_string(), serde_json::to_value(&self.${c.name}).unwrap_or(serde_json::Value::Null));\n`;
  });
  out += `        json\n`;
  out += `    }\n\n`;

  // copyWith
  out += `    pub fn copy_with(&self, updates: &HashMap<String, serde_json::Value>) -> Self {\n`;
  out += `        Self {\n`;
  t.columns.forEach((c, index) => {
    const comma = index < t.columns.length - 1 ? ',' : '';
    const rustType = getRustType(c.protoType);
    const optional = c.isPrimary ? '' : 'Option<';
    const optionalEnd = c.isPrimary ? '' : '>';
    out += `            ${c.name}: updates.get("${c.name}").and_then(|v| v.as_${getRustTypeForSerde(c.protoType)}()).unwrap_or(self.${c.name}.clone())${comma}\n`;
  });
  out += `        }\n`;
  out += `    }\n`;

  out += `}\n`;
  return out;
}

function getRustType(protoType: string): string {
  switch (protoType) {
    case "int32":
    case "int64":
      return "i64";
    case "double":
      return "f64";
    case "bool":
      return "bool";
    case "string":
      return "String";
    default:
      return "String";
  }
}

function getRustTypeForSerde(protoType: string): string {
  switch (protoType) {
    case "int32":
    case "int64":
      return "i64";
    case "double":
      return "f64";
    case "bool":
      return "bool";
    case "string":
      return "str";
    default:
      return "str";
  }
}
