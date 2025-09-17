/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates Kotlin data classes from SQL table definitions
 * with data class syntax and JSON serialization support.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";

export function generateKotlinModel(t: Table): string {
  const className = toPascal(t.name);
  const dataClassName = `${className}Data`;
  
  let out = `data class ${className}Data(\n`;
  t.columns.forEach((c, index) => {
    const kotlinType = getKotlinType(c.protoType);
    const nullable = c.isPrimary ? '' : '?';
    const comma = index < t.columns.length - 1 ? ',' : '';
    out += `    val ${c.name}${nullable}: ${kotlinType}${comma}\n`;
  });
  out += `)\n\n`;

  out += `class ${className} {\n`;
  t.columns.forEach(c => {
    const kotlinType = getKotlinType(c.protoType);
    const nullable = c.isPrimary ? '' : '?';
    out += `    var ${c.name}${nullable}: ${kotlinType}\n`;
  });

  // Constructor
  out += `\n    constructor(data: ${dataClassName}) {\n`;
  t.columns.forEach(c => {
    out += `        this.${c.name} = data.${c.name}\n`;
  });
  out += `    }\n\n`;

  // fromJSON
  out += `    companion object {\n`;
  out += `        fun fromJSON(json: Map<String, Any?>): ${className} {\n`;
  out += `            val data = ${dataClassName}(\n`;
  t.columns.forEach((c, index) => {
    const comma = index < t.columns.length - 1 ? ',' : '';
    out += `                ${c.name} = json["${c.name}"] as? ${getKotlinType(c.protoType)}${comma}\n`;
  });
  out += `            )\n`;
  out += `            return ${className}(data)\n`;
  out += `        }\n`;
  out += `    }\n\n`;

  // toJSON
  out += `    fun toJSON(): Map<String, Any?> {\n`;
  out += `        return mapOf(\n`;
  t.columns.forEach((c, index) => {
    const comma = index < t.columns.length - 1 ? ',' : '';
    out += `            "${c.name}" to ${c.name}${comma}\n`;
  });
  out += `        )\n`;
  out += `    }\n\n`;

  // copyWith
  out += `    fun copyWith(updates: Map<String, Any?>): ${className} {\n`;
  out += `        val data = ${dataClassName}(\n`;
  t.columns.forEach((c, index) => {
    const comma = index < t.columns.length - 1 ? ',' : '';
    out += `            ${c.name} = updates["${c.name}"] as? ${getKotlinType(c.protoType)} ?: this.${c.name}${comma}\n`;
  });
  out += `        )\n`;
  out += `        return ${className}(data)\n`;
  out += `    }\n`;

  out += `}\n`;
  return out;
}

function getKotlinType(protoType: string): string {
  switch (protoType) {
    case "int32":
    case "int64":
      return "Int";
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
