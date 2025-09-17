/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates Ruby model classes from SQL table definitions
 * with ActiveRecord attributes and JSON serialization.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";

export function generateRubyModel(t: Table): string {
  const className = toPascal(t.name);
  
  let out = `class ${className}\n`;
  t.columns.forEach(c => {
    out += `  attr_accessor :${c.name}\n`;
  });

  // Constructor
  out += `\n  def initialize(`;
  t.columns.forEach((c, index) => {
    const comma = index < t.columns.length - 1 ? ', ' : '';
    out += `${c.name}: nil${comma}`;
  });
  out += `)\n`;
  t.columns.forEach(c => {
    out += `    @${c.name} = ${c.name}\n`;
  });
  out += `  end\n\n`;

  // fromJSON
  out += `  def self.from_json(json)\n`;
  out += `    new(\n`;
  t.columns.forEach((c, index) => {
    const comma = index < t.columns.length - 1 ? ',' : '';
    out += `      ${c.name}: json['${c.name}']${comma}\n`;
  });
  out += `    )\n`;
  out += `  end\n\n`;

  // toJSON
  out += `  def to_json\n`;
  out += `    {\n`;
  t.columns.forEach((c, index) => {
    const comma = index < t.columns.length - 1 ? ',' : '';
    out += `      '${c.name}' => @${c.name}${comma}\n`;
  });
  out += `    }\n`;
  out += `  end\n\n`;

  // copyWith
  out += `  def copy_with(updates = {})\n`;
  out += `    self.class.new(\n`;
  t.columns.forEach((c, index) => {
    const comma = index < t.columns.length - 1 ? ',' : '';
    out += `      ${c.name}: updates[:${c.name}] || @${c.name}${comma}\n`;
  });
  out += `    )\n`;
  out += `  end\n\n`;

  // to_h (hash representation)
  out += `  def to_h\n`;
  out += `    {\n`;
  t.columns.forEach((c, index) => {
    const comma = index < t.columns.length - 1 ? ',' : '';
    out += `      ${c.name}: @${c.name}${comma}\n`;
  });
  out += `    }\n`;
  out += `  end\n`;

  out += `end\n`;
  return out;
}
