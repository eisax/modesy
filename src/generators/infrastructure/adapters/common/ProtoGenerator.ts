/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates Protocol Buffer (.proto) files from SQL table definitions
 * for use in gRPC services and data serialization.
 */

import { Table } from "../../../../parser";
import { toPascal } from "../../../domain/value-objects/StringUtils";

export function generateProto(t: Table): string {
  let out = `syntax = "proto3";\npackage ${t.name};\n\nmessage ${toPascal(t.name)} {\n`;
  t.columns.forEach((c: any, i: number) => {
    out += `  ${c.protoType} ${c.name} = ${i + 1};\n`;
  });
  out += "}\n";
  return out;
}
