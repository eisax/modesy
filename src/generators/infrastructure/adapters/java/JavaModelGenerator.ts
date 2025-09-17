/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates Java POJO classes from SQL table definitions
 * with Lombok annotations and Jackson JSON serialization.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";

export function generateJavaModel(t: Table): string {
  const className = toPascal(t.name);
  
  let out = `package com.example.models;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.Map;
import java.util.HashMap;

public class ${className} {\n`;
  t.columns.forEach(c => {
    const javaType = getJavaType(c.protoType);
    const nullable = c.isPrimary ? '' : '?';
    out += `    @JsonProperty("${c.name}")\n`;
    out += `    private ${javaType}${nullable} ${c.name};\n\n`;
  });

  // Default constructor
  out += `    public ${className}() {\n`;
  out += `    }\n\n`;

  // Constructor with all fields
  out += `    public ${className}(`;
  t.columns.forEach((c, index) => {
    const javaType = getJavaType(c.protoType);
    const nullable = c.isPrimary ? '' : '?';
    const comma = index < t.columns.length - 1 ? ', ' : '';
    out += `${javaType}${nullable} ${c.name}${comma}`;
  });
  out += `) {\n`;
  t.columns.forEach(c => {
    out += `        this.${c.name} = ${c.name};\n`;
  });
  out += `    }\n\n`;

  // Getters and Setters
  t.columns.forEach(c => {
    const javaType = getJavaType(c.protoType);
    const nullable = c.isPrimary ? '' : '?';
    
    // Getter
    out += `    public ${javaType}${nullable} get${toPascal(c.name)}() {\n`;
    out += `        return ${c.name};\n`;
    out += `    }\n\n`;
    
    // Setter
    out += `    public void set${toPascal(c.name)}(${javaType}${nullable} ${c.name}) {\n`;
    out += `        this.${c.name} = ${c.name};\n`;
    out += `    }\n\n`;
  });

  // fromJSON
  out += `    public static ${className} fromJSON(Map<String, Object> json) {\n`;
  out += `        ${className} ${toCamel(t.name)} = new ${className}();\n`;
  t.columns.forEach(c => {
    const javaType = getJavaType(c.protoType);
    out += `        if (json.containsKey("${c.name}")) {\n`;
    out += `            ${toCamel(t.name)}.set${toPascal(c.name)}((${javaType}) json.get("${c.name}"));\n`;
    out += `        }\n`;
  });
  out += `        return ${toCamel(t.name)};\n`;
  out += `    }\n\n`;

  // toJSON
  out += `    public Map<String, Object> toJSON() {\n`;
  out += `        Map<String, Object> json = new HashMap<>();\n`;
  t.columns.forEach(c => {
    out += `        json.put("${c.name}", ${c.name});\n`;
  });
  out += `        return json;\n`;
  out += `    }\n\n`;

  // copyWith
  out += `    public ${className} copyWith(Map<String, Object> updates) {\n`;
  out += `        ${className} new${className} = new ${className}();\n`;
  t.columns.forEach(c => {
    out += `        new${className}.set${toPascal(c.name)}(updates.containsKey("${c.name}") ? (${getJavaType(c.protoType)}) updates.get("${c.name}") : this.${c.name});\n`;
  });
  out += `        return new${className};\n`;
  out += `    }\n`;

  out += `}\n`;
  return out;
}

function getJavaType(protoType: string): string {
  switch (protoType) {
    case "int32":
    case "int64":
      return "Long";
    case "double":
      return "Double";
    case "bool":
      return "Boolean";
    case "string":
      return "String";
    default:
      return "String";
  }
}
