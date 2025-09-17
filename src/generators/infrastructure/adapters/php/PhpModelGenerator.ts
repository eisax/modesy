/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates PHP model classes from SQL table definitions
 * with Eloquent ORM attributes and JSON serialization.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";

export function generatePHMModel(t: Table): string {
  const className = toPascal(t.name);
  
  let out = `<?php

namespace App\\Models;

class ${className}
{\n`;
  t.columns.forEach(c => {
    const phpType = getPHPType(c.protoType);
    const nullable = c.isPrimary ? '' : '?';
    out += `    private ${phpType}${nullable} $${c.name};\n`;
  });

  // Constructor
  out += `\n    public function __construct(`;
  t.columns.forEach((c, index) => {
    const phpType = getPHPType(c.protoType);
    const nullable = c.isPrimary ? '' : '?';
    const comma = index < t.columns.length - 1 ? ', ' : '';
    out += `${phpType}${nullable} $${c.name} = null${comma}`;
  });
  out += `)\n`;
  out += `    {\n`;
  t.columns.forEach(c => {
    out += `        $this->${c.name} = $${c.name};\n`;
  });
  out += `    }\n\n`;

  // Getters and Setters
  t.columns.forEach(c => {
    const phpType = getPHPType(c.protoType);
    const nullable = c.isPrimary ? '' : '?';
    
    // Getter
    out += `    public function get${toPascal(c.name)}(): ${phpType}${nullable}\n`;
    out += `    {\n`;
    out += `        return $this->${c.name};\n`;
    out += `    }\n\n`;
    
    // Setter
    out += `    public function set${toPascal(c.name)}(${phpType}${nullable} $${c.name}): void\n`;
    out += `    {\n`;
    out += `        $this->${c.name} = $${c.name};\n`;
    out += `    }\n\n`;
  });

  // fromJSON
  out += `    public static function fromJSON(array $json): self\n`;
  out += `    {\n`;
  out += `        return new self(\n`;
  t.columns.forEach((c, index) => {
    const comma = index < t.columns.length - 1 ? ',' : '';
    out += `            $json['${c.name}'] ?? null${comma}\n`;
  });
  out += `        );\n`;
  out += `    }\n\n`;

  // toJSON
  out += `    public function toJSON(): array\n`;
  out += `    {\n`;
  out += `        return [\n`;
  t.columns.forEach((c, index) => {
    const comma = index < t.columns.length - 1 ? ',' : '';
    out += `            '${c.name}' => $this->${c.name}${comma}\n`;
  });
  out += `        ];\n`;
  out += `    }\n\n`;

  // copyWith
  out += `    public function copyWith(array $updates): self\n`;
  out += `    {\n`;
  out += `        return new self(\n`;
  t.columns.forEach((c, index) => {
    const comma = index < t.columns.length - 1 ? ',' : '';
    out += `            $updates['${c.name}'] ?? $this->${c.name}${comma}\n`;
  });
  out += `        );\n`;
  out += `    }\n`;

  out += `}\n`;
  return out;
}

function getPHPType(protoType: string): string {
  switch (protoType) {
    case "int32":
    case "int64":
      return "int";
    case "double":
      return "float";
    case "bool":
      return "bool";
    case "string":
      return "string";
    default:
      return "string";
  }
}
