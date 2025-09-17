/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates TypeScript model interfaces from SQL table definitions
 * with type safety and JSON serialization support.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";

export function generateTSModel(t: Table): string {
  const className = toPascal(t.name);
  const interfaceName = `I${className}`;
  
  let out = `export interface ${interfaceName} {\n`;
  t.columns.forEach(c => {
    const tsType = getTSType(c.protoType, c.isPrimary || false);
    out += `  ${c.name}${c.isPrimary ? '' : '?'}: ${tsType};\n`;
  });
  out += `}\n\n`;

  out += `export class ${className} implements ${interfaceName} {\n`;
  t.columns.forEach(c => {
    const tsType = getTSType(c.protoType, c.isPrimary || false);
    out += `  public ${c.name}${c.isPrimary ? '' : '?'}: ${tsType};\n`;
  });

  // Constructor
  out += `\n  constructor(data: Partial<${interfaceName}> = {}) {\n`;
  t.columns.forEach(c => {
    out += `    this.${c.name} = data.${c.name};\n`;
  });
  out += `  }\n\n`;

  // fromJSON
  out += `  static fromJSON(json: any): ${className} {\n`;
  out += `    return new ${className}({\n`;
  t.columns.forEach(c => {
    out += `      ${c.name}: json.${c.name},\n`;
  });
  out += `    });\n`;
  out += `  }\n\n`;

  // toJSON
  out += `  toJSON(): ${interfaceName} {\n`;
  out += `    return {\n`;
  t.columns.forEach(c => {
    out += `      ${c.name}: this.${c.name},\n`;
  });
  out += `    };\n`;
  out += `  }\n\n`;

  // copyWith
  out += `  copyWith(updates: Partial<${interfaceName}>): ${className} {\n`;
  out += `    return new ${className}({\n`;
  t.columns.forEach(c => {
    out += `      ${c.name}: updates.${c.name} !== undefined ? updates.${c.name} : this.${c.name},\n`;
  });
  out += `    });\n`;
  out += `  }\n`;

  out += `}\n`;
  return out;
}

function getTSType(protoType: string, isPrimary: boolean): string {
  switch (protoType) {
    case "int32":
    case "int64":
      return "number";
    case "double":
      return "number";
    case "bool":
      return "boolean";
    case "string":
      return "string";
    default:
      return "string";
  }
}
