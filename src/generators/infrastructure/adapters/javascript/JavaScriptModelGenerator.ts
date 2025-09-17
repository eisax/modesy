/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates JavaScript model classes from SQL table definitions
 * with ES6 class syntax and JSON serialization methods.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";

export function generateJSModel(t: Table): string {
  const className = toPascal(t.name);
  
  let out = `export class ${className} {\n`;
  t.columns.forEach(c => {
    out += `  ${c.name};\n`;
  });

  // Constructor
  out += `\n  constructor(data = {}) {\n`;
  t.columns.forEach(c => {
    out += `    this.${c.name} = data.${c.name};\n`;
  });
  out += `  }\n\n`;

  // fromJSON
  out += `  static fromJSON(json) {\n`;
  out += `    return new ${className}({\n`;
  t.columns.forEach(c => {
    out += `      ${c.name}: json.${c.name},\n`;
  });
  out += `    });\n`;
  out += `  }\n\n`;

  // toJSON
  out += `  toJSON() {\n`;
  out += `    return {\n`;
  t.columns.forEach(c => {
    out += `      ${c.name}: this.${c.name},\n`;
  });
  out += `    };\n`;
  out += `  }\n\n`;

  // copyWith
  out += `  copyWith(updates) {\n`;
  out += `    return new ${className}({\n`;
  t.columns.forEach(c => {
    out += `      ${c.name}: updates.${c.name} !== undefined ? updates.${c.name} : this.${c.name},\n`;
  });
  out += `    });\n`;
  out += `  }\n`;

  out += `}\n`;
  return out;
}
