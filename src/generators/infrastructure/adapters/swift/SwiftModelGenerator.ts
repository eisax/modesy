/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates Swift structs from SQL table definitions
 * with Codable protocol support and property wrappers.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";

export function generateSwiftModel(t: Table): string {
  const className = toPascal(t.name);
  
  let out = `import Foundation

struct ${className}: Codable {\n`;
  t.columns.forEach(c => {
    const swiftType = getSwiftType(c.protoType);
    const optional = c.isPrimary ? '' : '?';
    out += `    let ${c.name}${optional}: ${swiftType}\n`;
  });

  // CodingKeys
  out += `\n    enum CodingKeys: String, CodingKey {\n`;
  t.columns.forEach(c => {
    out += `        case ${c.name}\n`;
  });
  out += `    }\n\n`;

  // fromJSON
  out += `    static func fromJSON(_ json: [String: Any]) -> ${className}? {\n`;
  out += `        guard let data = try? JSONSerialization.data(withJSONObject: json),\n`;
  out += `              let decoded = try? JSONDecoder().decode(${className}.self, from: data) else {\n`;
  out += `            return nil\n`;
  out += `        }\n`;
  out += `        return decoded\n`;
  out += `    }\n\n`;

  // toJSON
  out += `    func toJSON() -> [String: Any] {\n`;
  out += `        guard let data = try? JSONEncoder().encode(self),\n`;
  out += `              let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any] else {\n`;
  out += `            return [:]\n`;
  out += `        }\n`;
  out += `        return json\n`;
  out += `    }\n\n`;

  // copyWith
  out += `    func copyWith(updates: [String: Any]) -> ${className} {\n`;
  out += `        return ${className}(\n`;
  t.columns.forEach((c, index) => {
    const comma = index < t.columns.length - 1 ? ',' : '';
    out += `            ${c.name}: updates["${c.name}"] as? ${getSwiftType(c.protoType)} ?? self.${c.name}${comma}\n`;
  });
  out += `        )\n`;
  out += `    }\n`;

  out += `}\n`;
  return out;
}

function getSwiftType(protoType: string): string {
  switch (protoType) {
    case "int32":
    case "int64":
      return "Int";
    case "double":
      return "Double";
    case "bool":
      return "Bool";
    case "string":
      return "String";
    default:
      return "String";
  }
}
