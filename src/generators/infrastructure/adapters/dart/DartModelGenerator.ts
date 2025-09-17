/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates Dart model classes from SQL table definitions
 * with JSON serialization support and copyWith methods.
 */

import { Table } from "../../../../parser";
import { toPascal } from "../../../domain/value-objects/StringUtils";

export function generateDartModel(t: Table): string {
  const className = toPascal(t.name);
  let out = `class ${className} {\n`;
  
  // Remove duplicate columns
  const uniqueColumns = t.columns.filter((col, index, self) => 
    index === self.findIndex(c => c.name === col.name)
  );
  
  uniqueColumns.forEach(c => {
    out += `  final ${dartType(c.protoType)} ${c.name};\n`;
  });

  // Constructor
  out += `\n  ${className}({`;
  out += uniqueColumns.map(c => `required this.${c.name}`).join(", ");
  out += `});\n\n`;

  // fromJson
  out += `  factory ${className}.fromJson(Map<String, dynamic> json) => ${className}(\n`;
  uniqueColumns.forEach(c => {
    out += `    ${c.name}: json['${c.name}'],\n`;
  });
  out += `  );\n\n`;

  // toJson
  out += `  Map<String, dynamic> toJson() => {\n`;
  uniqueColumns.forEach(c => {
    out += `    '${c.name}': ${c.name},\n`;
  });
  out += `  };\n\n`;

  // copyWith
  out += `  ${className} copyWith({\n`;
  uniqueColumns.forEach(c => {
    out += `    ${dartType(c.protoType)}? ${c.name},\n`;
  });
  out += `  }) => ${className}(\n`;
  uniqueColumns.forEach(c => {
    out += `    ${c.name}: ${c.name} ?? this.${c.name},\n`;
  });
  out += `  );\n`;

  out += `}\n`;
  return out;
}

function dartType(protoType: string): string {
  switch (protoType) {
    case "int32":
    case "int64":
      return "int";
    case "double":
      return "double";
    case "bool":
      return "bool";
    default:
      return "String";
  }
}
