/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file defines the metadata interfaces for enhanced code generation features
 * including validation, UI hints, relations, permissions, and localization.
 */

export interface FieldValidation {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  min?: number;
  max?: number;
  email?: boolean;
  phone?: boolean;
  url?: boolean;
  custom?: string;
}

export interface FieldUI {
  type?: 'text' | 'password' | 'textarea' | 'email' | 'phone' | 'url' | 'number' | 'date' | 'datetime' | 'time' | 'select' | 'multiselect' | 'checkbox' | 'radio' | 'file' | 'image';
  label?: string;
  placeholder?: string;
  helpText?: string;
  order?: number;
  group?: string;
  readonly?: boolean;
  hidden?: boolean;
  options?: Array<{value: string, label: string}>;
  rows?: number; // for textarea
  step?: number; // for number inputs
}

export interface FieldRelation {
  type: 'one-to-one' | 'one-to-many' | 'many-to-one' | 'many-to-many';
  targetTable: string;
  targetField: string;
  displayField?: string;
  cascade?: boolean;
  nullable?: boolean;
}

export interface FieldPermissions {
  roles: string[];
  read?: string[];
  write?: string[];
  delete?: string[];
}

export interface FieldMetadata {
  validation?: FieldValidation;
  ui?: FieldUI;
  relation?: FieldRelation;
  permissions?: FieldPermissions;
  computed?: {
    formula: string;
    dependencies: string[];
  };
  i18n?: {
    [locale: string]: {
      label: string;
      placeholder?: string;
      helpText?: string;
    };
  };
  seed?: {
    type: 'random' | 'sequence' | 'fixed' | 'faker';
    value?: any;
    fakerType?: string;
  };
}

export interface TableMetadata {
  name: string;
  displayName?: string;
  description?: string;
  roles?: string[];
  permissions?: {
    read?: string[];
    write?: string[];
    delete?: string[];
  };
  api?: {
    baseUrl?: string;
    endpoints?: {
      list?: string;
      create?: string;
      read?: string;
      update?: string;
      delete?: string;
      search?: string;
    };
    pagination?: {
      defaultLimit: number;
      maxLimit: number;
    };
  };
  ui?: {
    icon?: string;
    color?: string;
    order?: number;
    group?: string;
    showInMenu?: boolean;
  };
  fields: {
    [fieldName: string]: FieldMetadata;
  };
  seed?: {
    count: number;
    enabled: boolean;
  };
}

export interface ProjectMetadata {
  name: string;
  version: string;
  description?: string;
  author?: string;
  languages: string[];
  features: {
    validation: boolean;
    relations: boolean;
    permissions: boolean;
    uiHints: boolean;
    apiEndpoints: boolean;
    seedData: boolean;
    businessLogic: boolean;
    localization: boolean;
  };
  locales: string[];
  roles: string[];
  tables: TableMetadata[];
}

export interface GeneratorOptions {
  includeValidation: boolean;
  includeRelations: boolean;
  includePermissions: boolean;
  includeUIHints: boolean;
  includeAPIEndpoints: boolean;
  includeSeedData: boolean;
  includeBusinessLogic: boolean;
  includeLocalization: boolean;
  locales: string[];
  roles: string[];
  generateTests: boolean;
  generateDocs: boolean;
  generateMigration: boolean;
}
