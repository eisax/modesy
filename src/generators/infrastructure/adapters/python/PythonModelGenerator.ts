/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates Python model classes from SQL table definitions
 * with Pydantic models and SQLAlchemy ORM attributes.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";

export function generatePythonModel(t: Table): string {
  const className = toPascal(t.name);
  
  let out = `from dataclasses import dataclass, asdict
from typing import Optional, Dict, Any
from datetime import datetime

@dataclass
class ${className}:\n`;
  t.columns.forEach(c => {
    const pythonType = getPythonType(c.protoType);
    const optional = c.isPrimary ? '' : 'Optional[';
    const optionalEnd = c.isPrimary ? '' : ']';
    out += `    ${c.name}${c.isPrimary ? '' : ': ' + optional + pythonType + optionalEnd}\n`;
  });

  // fromJSON
  out += `\n    @classmethod\n`;
  out += `    def from_json(cls, json: Dict[str, Any]) -> '${className}':\n`;
  out += `        return cls(\n`;
  t.columns.forEach((c, index) => {
    const comma = index < t.columns.length - 1 ? ',' : '';
    out += `            ${c.name}=json.get('${c.name}')${comma}\n`;
  });
  out += `        )\n\n`;

  // toJSON
  out += `    def to_json(self) -> Dict[str, Any]:\n`;
  out += `        return asdict(self)\n\n`;

  // copyWith
  out += `    def copy_with(self, **updates) -> '${className}':\n`;
  out += `        data = asdict(self)\n`;
  out += `        data.update(updates)\n`;
  out += `        return ${className}(**data)\n`;

  out += `\n`;
  return out;
}

function getPythonType(protoType: string): string {
  switch (protoType) {
    case "int32":
    case "int64":
      return "int";
    case "double":
      return "float";
    case "bool":
      return "bool";
    case "string":
      return "str";
    default:
      return "str";
  }
}
