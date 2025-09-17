/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * Main export file for the generators module
 */

// Domain exports
export * from './domain/entities/CodeGenerationRequest';
export * from './domain/entities/GeneratedFile';
export * from './domain/value-objects/Language';
export * from './domain/value-objects/GenerationOptions';
export * from './domain/value-objects/CodeTemplate';

// Application exports
export * from './application/services/CodeGenerationService';

// Infrastructure exports
export * from './infrastructure/adapters/GeneratorFactory';
export * from './infrastructure/adapters/FileWriterAdapter';
export * from './infrastructure/adapters/CodeGeneratorAdapter';
export * from './infrastructure/adapters/TemplateRepositoryAdapter';

// Language-specific generators
export * from './infrastructure/adapters/dart/DartModelGenerator';
export * from './infrastructure/adapters/dart/DartControllerGenerator';

// Legacy exports for backward compatibility
export * from './domain/value-objects/StringUtils';
export * from './infrastructure/adapters/dart/DartModelGenerator';
export * from './infrastructure/adapters/dart/DartControllerGenerator';
export * from './infrastructure/adapters/dart/DartRepositoryGenerator';
export * from './infrastructure/adapters/dart/DartViewGenerator';
export * from './infrastructure/adapters/common/ProtoGenerator';
export * from './infrastructure/adapters/common/SeedDataGenerator';
