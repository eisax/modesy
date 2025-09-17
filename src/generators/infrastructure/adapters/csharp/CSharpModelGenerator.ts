/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates C# model classes from SQL table definitions
 * with Entity Framework attributes and JSON serialization support.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";

export function generateCSharpModel(t: Table): string {
  const className = toPascal(t.name);
  
  let out = `using System;
using System.Collections.Generic;
using System.Text.Json.Serialization;

namespace Example.Models
{
    public class ${className}
    {\n`;
  t.columns.forEach(c => {
    const csharpType = getCSharpType(c.protoType);
    const nullable = c.isPrimary ? '' : '?';
    out += `        [JsonPropertyName("${c.name}")]\n`;
    out += `        public ${csharpType}${nullable} ${toPascal(c.name)} { get; set; }\n\n`;
  });

  // Default constructor
  out += `        public ${className}()\n`;
  out += `        {\n`;
  out += `        }\n\n`;

  // Constructor with all fields
  out += `        public ${className}(`;
  t.columns.forEach((c, index) => {
    const csharpType = getCSharpType(c.protoType);
    const nullable = c.isPrimary ? '' : '?';
    const comma = index < t.columns.length - 1 ? ', ' : '';
    out += `${csharpType}${nullable} ${toCamel(c.name)}${comma}`;
  });
  out += `)\n`;
  out += `        {\n`;
  t.columns.forEach(c => {
    out += `            ${toPascal(c.name)} = ${toCamel(c.name)};\n`;
  });
  out += `        }\n\n`;

  // fromJSON
  out += `        public static ${className} FromJSON(Dictionary<string, object> json)\n`;
  out += `        {\n`;
  out += `            var ${toCamel(t.name)} = new ${className}();\n`;
  t.columns.forEach(c => {
    const csharpType = getCSharpType(c.protoType);
    out += `            if (json.ContainsKey("${c.name}"))\n`;
    out += `            {\n`;
    out += `                ${toCamel(t.name)}.${toPascal(c.name)} = (${csharpType}${c.isPrimary ? '' : '?'}) json["${c.name}"];\n`;
    out += `            }\n`;
  });
  out += `            return ${toCamel(t.name)};\n`;
  out += `        }\n\n`;

  // toJSON
  out += `        public Dictionary<string, object> ToJSON()\n`;
  out += `        {\n`;
  out += `            return new Dictionary<string, object>\n`;
  out += `            {\n`;
  t.columns.forEach((c, index) => {
    const comma = index < t.columns.length - 1 ? ',' : '';
    out += `                ["${c.name}"] = ${toPascal(c.name)}${comma}\n`;
  });
  out += `            };\n`;
  out += `        }\n\n`;

  // copyWith
  out += `        public ${className} CopyWith(Dictionary<string, object> updates)\n`;
  out += `        {\n`;
  out += `            return new ${className}(\n`;
  t.columns.forEach((c, index) => {
    const csharpType = getCSharpType(c.protoType);
    const nullable = c.isPrimary ? '' : '?';
    const comma = index < t.columns.length - 1 ? ',' : '';
    out += `                ${toCamel(c.name)}: updates.ContainsKey("${c.name}") ? (${csharpType}${nullable}) updates["${c.name}"] : ${toPascal(c.name)}${comma}\n`;
  });
  out += `            );\n`;
  out += `        }\n`;

  out += `    }\n`;
  out += `}\n`;
  return out;
}

function getCSharpType(protoType: string): string {
  switch (protoType) {
    case "int32":
    case "int64":
      return "long";
    case "double":
      return "double";
    case "bool":
      return "bool";
    case "string":
      return "string";
    default:
      return "string";
  }
}
