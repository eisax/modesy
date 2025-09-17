/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file handles parsing and management of metadata configuration files
 * that enhance code generation with validation, UI hints, and other features.
 */

import fs from 'fs';
import path from 'path';
import { Table } from './parser';
import { ProjectMetadata, TableMetadata, FieldMetadata, GeneratorOptions } from './metadata';

export function parseMetadataFile(filePath: string): ProjectMetadata | null {
  if (!fs.existsSync(filePath)) {
    return null;
  }

  const content = fs.readFileSync(filePath, 'utf-8');
  const ext = path.extname(filePath).toLowerCase();

  try {
    if (ext === '.json') {
      return JSON.parse(content);
    } else if (ext === '.yaml' || ext === '.yml') {
      // For now, we'll expect JSON format. In production, you'd use a YAML parser
      console.warn('YAML parsing not implemented yet. Please use JSON format.');
      return null;
    } else {
      console.warn(`Unsupported metadata file format: ${ext}`);
      return null;
    }
  } catch (error) {
    console.error(`Error parsing metadata file: ${error}`);
    return null;
  }
}

export function createDefaultMetadata(tables: Table[]): ProjectMetadata {
  return {
    name: 'Generated Project',
    version: '1.0.0',
    description: 'Auto-generated from SQL schema',
    languages: ['dart', 'typescript', 'javascript', 'kotlin', 'swift', 'java', 'csharp', 'rust', 'go', 'php', 'ruby', 'python'],
    features: {
      validation: true,
      relations: false,
      permissions: false,
      uiHints: true,
      apiEndpoints: true,
      seedData: false,
      businessLogic: false,
      localization: false,
    },
    locales: ['en'],
    roles: ['admin', 'user'],
    tables: tables.map(table => createDefaultTableMetadata(table))
  };
}

function createDefaultTableMetadata(table: Table): TableMetadata {
  const fields: { [fieldName: string]: FieldMetadata } = {};
  
  table.columns.forEach(column => {
    const validation: any = {
      required: column.isPrimary || !column.name.includes('_at'),
    };
    
    if (column.protoType === 'string') {
      validation.minLength = 1;
      validation.maxLength = 255;
    }
    
    fields[column.name] = {
      validation,
      ui: {
        type: getDefaultUIType(column.protoType) as any,
        label: formatFieldLabel(column.name),
        order: table.columns.indexOf(column),
      },
      seed: {
        type: 'random',
        fakerType: getFakerType(column.protoType, column.name),
      }
    };
  });

  return {
    name: table.name,
    displayName: formatTableName(table.name),
    description: `Auto-generated table for ${table.name}`,
    roles: ['admin', 'user'],
    api: {
      baseUrl: '/api',
      endpoints: {
        list: `/${table.name}s`,
        create: `/${table.name}s`,
        read: `/${table.name}s/{id}`,
        update: `/${table.name}s/{id}`,
        delete: `/${table.name}s/{id}`,
        search: `/${table.name}s/search`,
      },
      pagination: {
        defaultLimit: 20,
        maxLimit: 100,
      },
    },
    ui: {
      icon: 'table',
      order: 0,
      showInMenu: true,
    },
    fields,
    seed: {
      count: 10,
      enabled: false,
    },
  };
}

function getDefaultUIType(protoType: string): string {
  switch (protoType) {
    case 'string':
      return 'text';
    case 'int32':
    case 'int64':
      return 'number';
    case 'double':
    case 'float':
      return 'number';
    case 'bool':
      return 'checkbox';
    default:
      return 'text';
  }
}

function formatFieldLabel(fieldName: string): string {
  return fieldName
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function formatTableName(tableName: string): string {
  return tableName
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function getFakerType(protoType: string, fieldName: string): string {
  const lowerFieldName = fieldName.toLowerCase();
  
  if (lowerFieldName.includes('email')) return 'internet.email';
  if (lowerFieldName.includes('name')) return 'name.fullName';
  if (lowerFieldName.includes('phone')) return 'phone.phoneNumber';
  if (lowerFieldName.includes('address')) return 'address.streetAddress';
  if (lowerFieldName.includes('city')) return 'address.city';
  if (lowerFieldName.includes('country')) return 'address.country';
  if (lowerFieldName.includes('url') || lowerFieldName.includes('website')) return 'internet.url';
  if (lowerFieldName.includes('description')) return 'lorem.paragraph';
  if (lowerFieldName.includes('title')) return 'lorem.sentence';
  if (lowerFieldName.includes('date')) return 'date.past';
  if (lowerFieldName.includes('time')) return 'date.recent';
  
  switch (protoType) {
    case 'string':
      return 'lorem.word';
    case 'int32':
    case 'int64':
      return 'datatype.number';
    case 'double':
    case 'float':
      return 'datatype.float';
    case 'bool':
      return 'datatype.boolean';
    default:
      return 'lorem.word';
  }
}

export function mergeTableWithMetadata(table: Table, metadata: TableMetadata): Table & { metadata: TableMetadata } {
  return {
    ...table,
    metadata
  };
}

export function getFieldMetadata(tableName: string, fieldName: string, projectMetadata: ProjectMetadata): FieldMetadata | null {
  const table = projectMetadata.tables.find(t => t.name === tableName);
  if (!table) return null;
  
  return table.fields[fieldName] || null;
}

export function getTableMetadata(tableName: string, projectMetadata: ProjectMetadata): TableMetadata | null {
  return projectMetadata.tables.find(t => t.name === tableName) || null;
}
