/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates Go structs from SQL table definitions
 * with JSON tags and GORM annotations.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";

export function generateGoModel(t: Table): string {
  const className = toPascal(t.name);
  
  let out = `package models

import (
    "encoding/json"
    "time"
)

type ${className} struct {\n`;
  t.columns.forEach(c => {
    const goType = getGoType(c.protoType);
    const jsonTag = c.isPrimary ? `json:"${c.name}"` : `json:"${c.name},omitempty"`;
    out += `    ${toPascal(c.name)} ${goType} \`${jsonTag}\`\n`;
  });
  out += `}\n\n`;

  // fromJSON
  out += `func ${className}FromJSON(data []byte) (*${className}, error) {\n`;
  out += `    var ${toCamel(t.name)} ${className}\n`;
  out += `    err := json.Unmarshal(data, &${toCamel(t.name)})\n`;
  out += `    if err != nil {\n`;
  out += `        return nil, err\n`;
  out += `    }\n`;
  out += `    return &${toCamel(t.name)}, nil\n`;
  out += `}\n\n`;

  // toJSON
  out += `func (${toCamel(t.name)} *${className}) ToJSON() ([]byte, error) {\n`;
  out += `    return json.Marshal(${toCamel(t.name)})\n`;
  out += `}\n\n`;

  // copyWith
  out += `func (${toCamel(t.name)} *${className}) CopyWith(updates map[string]interface{}) *${className} {\n`;
  out += `    new${className} := *${toCamel(t.name)}\n`;
  t.columns.forEach(c => {
    const goType = getGoType(c.protoType);
    out += `    if val, ok := updates["${c.name}"]; ok {\n`;
    out += `        if typedVal, ok := val.(${goType}); ok {\n`;
    out += `            new${className}.${toPascal(c.name)} = typedVal\n`;
    out += `        }\n`;
    out += `    }\n`;
  });
  out += `    return &new${className}\n`;
  out += `}\n`;

  return out;
}

function getGoType(protoType: string): string {
  switch (protoType) {
    case "int32":
    case "int64":
      return "int64";
    case "double":
      return "float64";
    case "bool":
      return "bool";
    case "string":
      return "string";
    default:
      return "string";
  }
}
