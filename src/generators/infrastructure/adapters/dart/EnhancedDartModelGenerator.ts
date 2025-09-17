/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates enhanced Dart model classes with validation,
 * metadata support, and advanced features from SQL table definitions.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";
import { FieldMetadata, TableMetadata } from "../../../../metadata";

export function generateEnhancedDartModel(t: Table, tableMetadata?: TableMetadata): string {
  const className = toPascal(t.name);
  const displayName = tableMetadata?.displayName || className;
  
  let out = `import 'dart:convert';
import 'package:json_annotation/json_annotation.dart';
${tableMetadata?.fields ? generateImportsForRelations(tableMetadata) : ''}

part '${t.name}_model.g.dart';

@JsonSerializable()
class ${className} {
${generateFields(t, tableMetadata)}
${generateConstructor(t, tableMetadata)}
${generateGetters(t, tableMetadata)}
${generateSetters(t, tableMetadata)}
${generateValidationMethods(t, tableMetadata)}
${generateBusinessLogicMethods(t, tableMetadata)}
${generateCopyWith(t)}
${generateToJson(t)}
${generateFromJson(t)}
${generateToString(t, displayName)}
${generateEquality(t)}
${generateHashCode(t)}
}`;

  return out;
}

function generateFields(t: Table, tableMetadata?: TableMetadata): string {
  let out = '';
  
  // Remove duplicate columns
  const uniqueColumns = t.columns.filter((col, index, self) => 
    index === self.findIndex(c => c.name === col.name)
  );
  
  uniqueColumns.forEach(column => {
    const fieldMetadata = tableMetadata?.fields[column.name];
    const dartType = getDartType(column.protoType, fieldMetadata);
    const isRequired = fieldMetadata?.validation?.required ?? (column.isPrimary || !column.name.includes('_at'));
    const jsonKey = fieldMetadata?.ui?.hidden ? '@JsonKey(includeFromJson: false, includeToJson: false)' : '';
    const defaultValue = getDefaultValue(column.protoType, fieldMetadata);
    
    out += `  ${jsonKey ? jsonKey + '\n  ' : ''}${isRequired ? '' : 'final '}${dartType} ${column.name}${isRequired ? '' : '?'}${defaultValue ? ' = $defaultValue' : ''};\n`;
  });
  
  return out;
}

function generateConstructor(t: Table, tableMetadata?: TableMetadata): string {
  const className = toPascal(t.name);
  
  // Remove duplicate columns
  const uniqueColumns = t.columns.filter((col, index, self) => 
    index === self.findIndex(c => c.name === col.name)
  );
  
  const requiredFields = uniqueColumns.filter(col => {
    const fieldMetadata = tableMetadata?.fields[col.name];
    return fieldMetadata?.validation?.required ?? (col.isPrimary || !col.name.includes('_at'));
  });
  
  const optionalFields = uniqueColumns.filter(col => {
    const fieldMetadata = tableMetadata?.fields[col.name];
    return !(fieldMetadata?.validation?.required ?? (col.isPrimary || !col.name.includes('_at')));
  });

  let out = `\n  ${className}({`;
  
  // Required fields
  requiredFields.forEach(col => {
    const dartType = getDartType(col.protoType, tableMetadata?.fields[col.name]);
    out += `\n    required this.${col.name},`;
  });
  
  // Optional fields
  optionalFields.forEach(col => {
    const dartType = getDartType(col.protoType, tableMetadata?.fields[col.name]);
    const defaultValue = getDefaultValue(col.protoType, tableMetadata?.fields[col.name]);
    out += `\n    this.${col.name}${defaultValue ? ' = $defaultValue' : ''},`;
  });
  
  out += `\n  });\n`;
  
  return out;
}

function generateGetters(t: Table, tableMetadata?: TableMetadata): string {
  let out = '';
  
  t.columns.forEach(column => {
    const fieldMetadata = tableMetadata?.fields[column.name];
    if (fieldMetadata?.computed) {
      out += `\n  ${getDartType(column.protoType, fieldMetadata)} get ${column.name}Computed {\n`;
      out += `    ${fieldMetadata.computed.formula}\n`;
      out += `  }\n`;
    }
  });
  
  return out;
}

function generateSetters(t: Table, tableMetadata?: TableMetadata): string {
  let out = '';
  
  t.columns.forEach(column => {
    const fieldMetadata = tableMetadata?.fields[column.name];
    if (fieldMetadata?.ui?.readonly) {
      return; // Skip readonly fields
    }
    
    const dartType = getDartType(column.protoType, fieldMetadata);
    out += `\n  set ${column.name}(${dartType} value) {\n`;
    out += `    ${column.name} = value;\n`;
    out += `  }\n`;
  });
  
  return out;
}

function generateValidationMethods(t: Table, tableMetadata?: TableMetadata): string {
  let out = '\n  // Validation methods\n';
  
  // Remove duplicate columns
  const uniqueColumns = t.columns.filter((col, index, self) => 
    index === self.findIndex(c => c.name === col.name)
  );
  
  uniqueColumns.forEach(column => {
    const fieldMetadata = tableMetadata?.fields[column.name];
    if (!fieldMetadata?.validation) return;
    
    const validation = fieldMetadata.validation;
    out += `\n  String? validate${toPascal(column.name)}() {\n`;
    
    if (validation.required) {
      out += `    if (${column.name} == null || ${column.name}.toString().isEmpty) {\n`;
      out += `      return '${getFieldLabel(column.name, tableMetadata)} is required';\n`;
      out += `    }\n`;
    }
    
    if (validation.minLength !== undefined) {
      out += `    if (${column.name} != null && ${column.name}.toString().length < ${validation.minLength}) {\n`;
      out += `      return '${getFieldLabel(column.name, tableMetadata)} must be at least ${validation.minLength} characters';\n`;
      out += `    }\n`;
    }
    
    if (validation.maxLength !== undefined) {
      out += `    if (${column.name} != null && ${column.name}.toString().length > ${validation.maxLength}) {\n`;
      out += `      return '${getFieldLabel(column.name, tableMetadata)} must be no more than ${validation.maxLength} characters';\n`;
      out += `    }\n`;
    }
    
    if (validation.email) {
      out += `    if (${column.name} != null && !RegExp(r'^[a-zA-Z0-9._%-]+@[a-z0-9.-]+\\.[a-z]{2,4}\$').hasMatch(${column.name}.toString())) {\n`;
      out += `      return '${getFieldLabel(column.name, tableMetadata)} must be a valid email address';\n`;
      out += `    }\n`;
    }
    
    if (validation.phone) {
      out += `    if (${column.name} != null && !RegExp(r'^\\+?[1-9]\\d{1,14}\$').hasMatch(${column.name}.toString().replaceAll(' ', '').replaceAll('-', '').replaceAll('(', '').replaceAll(')', ''))) {\n`;
      out += `      return '${getFieldLabel(column.name, tableMetadata)} must be a valid phone number';\n`;
      out += `    }\n`;
    }
    
    if (validation.url) {
      out += `    if (${column.name} != null && !RegExp(r'^https?:\\/\\/(www\\.)?[-a-zA-Z0-9@:%._\\+~#=]{1,256}\\.[a-zA-Z0-9()]{1,6}\\b([-a-zA-Z0-9()@:%_\\+.~#?&//=]*)\$').hasMatch(${column.name}.toString())) {\n`;
      out += `      return '${getFieldLabel(column.name, tableMetadata)} must be a valid URL';\n`;
      out += `    }\n`;
    }
    
    if (validation.pattern) {
      out += `    if (${column.name} != null && !RegExp(r'${validation.pattern}').hasMatch(${column.name}.toString())) {\n`;
      out += `      return '${getFieldLabel(column.name, tableMetadata)} format is invalid';\n`;
      out += `    }\n`;
    }
    
    if (validation.min !== undefined) {
      out += `    if (${column.name} != null && ${column.name} < ${validation.min}) {\n`;
      out += `      return '${getFieldLabel(column.name, tableMetadata)} must be at least ${validation.min}';\n`;
      out += `    }\n`;
    }
    
    if (validation.max !== undefined) {
      out += `    if (${column.name} != null && ${column.name} > ${validation.max}) {\n`;
      out += `      return '${getFieldLabel(column.name, tableMetadata)} must be no more than ${validation.max}';\n`;
      out += `    }\n`;
    }
    
    out += `    return null;\n`;
    out += `  }\n`;
  });
  
  out += `\n  Map<String, String?> validateAll() {\n`;
  out += `    return {\n`;
  uniqueColumns.forEach(column => {
    const fieldMetadata = tableMetadata?.fields[column.name];
    if (fieldMetadata?.validation) {
      out += `      '${column.name}': validate${toPascal(column.name)}(),\n`;
    }
  });
  out += `    };\n`;
  out += `  }\n`;
  
  return out;
}

function generateBusinessLogicMethods(t: Table, tableMetadata?: TableMetadata): string {
  let out = '\n  // Business logic methods\n';
  
  // Remove duplicate columns
  const uniqueColumns = t.columns.filter((col, index, self) => 
    index === self.findIndex(c => c.name === col.name)
  );
  
  uniqueColumns.forEach(column => {
    const fieldMetadata = tableMetadata?.fields[column.name];
    if (fieldMetadata?.computed) {
      out += `\n  ${getDartType(column.protoType, fieldMetadata)} get ${column.name}Computed {\n`;
      out += `    ${fieldMetadata.computed.formula}\n`;
      out += `  }\n`;
    }
  });
  
  return out;
}

function generateCopyWith(t: Table): string {
  const className = toPascal(t.name);
  
  // Remove duplicate columns
  const uniqueColumns = t.columns.filter((col, index, self) => 
    index === self.findIndex(c => c.name === col.name)
  );
  
  let out = `\n  ${className} copyWith({\n`;
  uniqueColumns.forEach(c => {
    out += `    ${getDartType(c.protoType)}? ${c.name},\n`;
  });
  out += `  }) => ${className}(\n`;
  uniqueColumns.forEach(c => {
    out += `    ${c.name}: ${c.name} ?? this.${c.name},\n`;
  });
  out += `  );\n`;
  
  return out;
}

function generateToJson(t: Table): string {
  const className = toPascal(t.name);
  return `\n  Map<String, dynamic> toJson() => _$${className}ToJson(this);\n`;
}

function generateFromJson(t: Table): string {
  const className = toPascal(t.name);
  return `\n  factory ${className}.fromJson(Map<String, dynamic> json) => _$${className}FromJson(json);\n`;
}

function generateToString(t: Table, displayName: string): string {
  // Remove duplicate columns
  const uniqueColumns = t.columns.filter((col, index, self) => 
    index === self.findIndex(c => c.name === col.name)
  );
  
  return `\n  @override\n  String toString() => '$displayName(${uniqueColumns.map(c => c.name).join(', ')})';\n`;
}

function generateEquality(t: Table): string {
  const className = toPascal(t.name);
  
  // Remove duplicate columns
  const uniqueColumns = t.columns.filter((col, index, self) => 
    index === self.findIndex(c => c.name === col.name)
  );
  
  return `\n  @override\n  bool operator ==(Object other) =>\n      identical(this, other) ||\n      other is ${className} &&\n      runtimeType == other.runtimeType &&\n      ${uniqueColumns.map(c => `${c.name} == other.${c.name}`).join(' &&\n      ')};\n`;
}

function generateHashCode(t: Table): string {
  // Remove duplicate columns
  const uniqueColumns = t.columns.filter((col, index, self) => 
    index === self.findIndex(c => c.name === col.name)
  );
  
  return `\n  @override\n  int get hashCode => ${uniqueColumns.map(c => c.name).join(' ^ ')}.hashCode;\n`;
}

function generateImportsForRelations(tableMetadata: TableMetadata): string {
  const relations = Object.values(tableMetadata.fields).filter(f => f.relation);
  if (relations.length === 0) return '';
  
  return relations.map(r => `import '../models/${r.relation!.targetTable}_model.dart';`).join('\n');
}

function getDartType(protoType: string, fieldMetadata?: FieldMetadata): string {
  switch (protoType) {
    case 'string':
      return 'String';
    case 'int32':
    case 'int64':
      return 'int';
    case 'double':
    case 'float':
      return 'double';
    case 'bool':
      return 'bool';
    default:
      return 'String';
  }
}

function getDefaultValue(protoType: string, fieldMetadata?: FieldMetadata): string {
  if (fieldMetadata?.validation?.required) return '';
  
  switch (protoType) {
    case 'string':
      return "''";
    case 'int32':
    case 'int64':
      return '0';
    case 'double':
    case 'float':
      return '0.0';
    case 'bool':
      return 'false';
    default:
      return "''";
  }
}

function getFieldLabel(fieldName: string, tableMetadata?: TableMetadata): string {
  const fieldMetadata = tableMetadata?.fields[fieldName];
  return fieldMetadata?.ui?.label || fieldName
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}
