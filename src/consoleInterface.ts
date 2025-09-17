/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file provides interactive console interfaces for user input
 * including language selection, feature configuration, and metadata file handling.
 * Enhanced with proper logging, validation, and production-ready features.
 */

import * as readline from 'readline';
import * as fs from 'fs';
import * as path from 'path';
import { GeneratorOptions } from './metadata';
import { logger } from './logger';
import { Colors } from './utils/colors';

// Language configuration with detailed information
const LANGUAGE_OPTIONS = [
  { id: '1', name: 'Dart (Flutter)', description: 'Mobile and web development with Flutter framework' },
  { id: '2', name: 'TypeScript (Node.js)', description: 'Type-safe JavaScript for backend and full-stack development' },
  { id: '3', name: 'JavaScript (Node.js)', description: 'Server-side JavaScript with Express.js framework' },
  { id: '4', name: 'Kotlin (Android/JVM)', description: 'Android development and JVM-based backend services' },
  { id: '5', name: 'Swift (iOS/macOS)', description: 'iOS and macOS development with Vapor framework' },
  { id: '6', name: 'Java (JVM)', description: 'Enterprise applications with Spring Boot framework' },
  { id: '7', name: 'C# (.NET)', description: 'Cross-platform development with ASP.NET Core' },
  { id: '8', name: 'Rust', description: 'Systems programming with Actix-web framework' },
  { id: '9', name: 'Go', description: 'Cloud-native applications with Gin framework' },
  { id: '10', name: 'PHP', description: 'Web development with Laravel framework' },
  { id: '11', name: 'Ruby', description: 'Web applications with Ruby on Rails framework' },
  { id: '12', name: 'Python', description: 'Data science and web APIs with FastAPI framework' },
  { id: '13', name: 'All languages', description: 'Generate code for all supported languages' }
];

// Input validation utilities
class InputValidator {
  static isValidLanguageChoice(input: string): boolean {
    const choice = parseInt(input.trim());
    return !isNaN(choice) && choice >= 1 && choice <= 13;
  }

  static isValidYesNo(input: string): boolean {
    const normalized = input.trim().toLowerCase();
    return ['y', 'yes', 'n', 'no', 'true', 'false', '1', '0'].includes(normalized);
  }

  static parseYesNo(input: string): boolean {
    const normalized = input.trim().toLowerCase();
    return ['y', 'yes', 'true', '1'].includes(normalized);
  }

  static isValidFilePath(input: string): boolean {
    try {
      const resolvedPath = path.resolve(input.trim());
      return fs.existsSync(resolvedPath);
    } catch {
      return false;
    }
  }

  static isValidCommaSeparated(input: string): string[] {
    return input.split(',')
      .map(item => item.trim())
      .filter(item => item.length > 0);
  }
}

// Enhanced readline interface with retry logic
class EnhancedReadline {
  private rl: readline.Interface;

  constructor() {
    this.rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  }

  async question(prompt: string, validator?: (input: string) => boolean, errorMessage?: string): Promise<string> {
    return new Promise((resolve) => {
      const askQuestion = () => {
        this.rl.question(prompt, (answer: string) => {
          if (!validator || validator(answer)) {
      resolve(answer.trim());
          } else {
            logger.warn(errorMessage || 'Invalid input. Please try again.');
            askQuestion();
          }
        });
      };
      askQuestion();
    });
  }

  close(): void {
    this.rl.close();
  }
}

export async function promptForLanguage(): Promise<string> {
  logger.info('Starting language selection process');
  
  const rl = new EnhancedReadline();

  try {
    logger.info('\n' + '='.repeat(60));
    logger.info('Welcome to Modesy Advanced Code Generator!');
    logger.info('='.repeat(60));
    logger.info('\nPlease select a target language for code generation:\n');

    LANGUAGE_OPTIONS.forEach(option => {
      logger.info(`${option.id.padEnd(3)}. ${option.name}`);
      logger.info(`     ${option.description}\n`);
    });

    const language = await rl.question(
      'Enter your choice (1-13): ',
      InputValidator.isValidLanguageChoice,
      'Please enter a valid number between 1 and 13'
    );

    const selectedOption = LANGUAGE_OPTIONS.find(opt => opt.id === language);
    if (selectedOption) {
      logger.success(`Language selected: ${selectedOption.name}`);
    }

    rl.close();
  return language;
  } catch (error) {
    logger.error('Error during language selection', error);
    rl.close();
    throw error;
  }
}

// Feature configuration with detailed descriptions
const FEATURE_OPTIONS = [
  {
    key: 'includeValidation' as keyof GeneratorOptions,
    name: 'Field Validation',
    description: 'Generate validation rules and constraints for form fields',
    prompt: 'Include field validation rules? (y/n)',
    category: 'Data Validation'
  },
  {
    key: 'includeRelations' as keyof GeneratorOptions,
    name: 'Database Relations',
    description: 'Generate foreign key relationships and associations',
    prompt: 'Include foreign key relationships? (y/n)',
    category: 'Data Modeling'
  },
  {
    key: 'includePermissions' as keyof GeneratorOptions,
    name: 'Role-Based Permissions',
    description: 'Generate role-based access control and authorization',
    prompt: 'Include role-based permissions? (y/n)',
    category: 'Security'
  },
  {
    key: 'includeUIHints' as keyof GeneratorOptions,
    name: 'UI Hints & Layouts',
    description: 'Generate form layouts and UI component specifications',
    prompt: 'Include UI hints and form layouts? (y/n)',
    category: 'User Interface'
  },
  {
    key: 'includeAPIEndpoints' as keyof GeneratorOptions,
    name: 'API Endpoints',
    description: 'Generate RESTful API endpoint configurations',
    prompt: 'Include API endpoint configuration? (y/n)',
    category: 'API Development'
  },
  {
    key: 'includeSeedData' as keyof GeneratorOptions,
    name: 'Seed Data',
    description: 'Generate realistic test data for development',
    prompt: 'Include seed data generation? (y/n)',
    category: 'Testing'
  },
  {
    key: 'includeBusinessLogic' as keyof GeneratorOptions,
    name: 'Business Logic',
    description: 'Generate custom business rule templates',
    prompt: 'Include custom business logic? (y/n)',
    category: 'Business Rules'
  },
  {
    key: 'includeLocalization' as keyof GeneratorOptions,
    name: 'Internationalization',
    description: 'Generate multi-language support and i18n features',
    prompt: 'Include internationalization (i18n)? (y/n)',
    category: 'Localization'
  },
  {
    key: 'generateTests' as keyof GeneratorOptions,
    name: 'Unit Tests',
    description: 'Generate unit test files for generated code',
    prompt: 'Generate unit tests? (y/n)',
    category: 'Testing'
  },
  {
    key: 'generateDocs' as keyof GeneratorOptions,
    name: 'Documentation',
    description: 'Generate API documentation and code comments',
    prompt: 'Generate documentation? (y/n)',
    category: 'Documentation'
  },
  {
    key: 'generateMigration' as keyof GeneratorOptions,
    name: 'Database Migrations',
    description: 'Generate database migration scripts',
    prompt: 'Generate migration scripts? (y/n)',
    category: 'Database'
  }
];

export async function promptForFeatures(): Promise<GeneratorOptions> {
  logger.info('Starting advanced features configuration');
  
  const rl = new EnhancedReadline();

  try {
    logger.info('\n' + '='.repeat(60));
    logger.info('Advanced Features Configuration');
    logger.info('='.repeat(60));
    logger.info('\nSelect which features to include in your generated code:\n');

  const options: GeneratorOptions = {
    includeValidation: false,
    includeRelations: false,
    includePermissions: false,
    includeUIHints: false,
    includeAPIEndpoints: false,
    includeSeedData: false,
    includeBusinessLogic: false,
    includeLocalization: false,
    locales: ['en'],
    roles: ['admin', 'user'],
    generateTests: false,
    generateDocs: false,
    generateMigration: false,
  };

    // Group features by category
    const categories = [...new Set(FEATURE_OPTIONS.map(f => f.category))];
    
    for (const category of categories) {
      logger.info(`\n${category}:`);
      logger.info('-'.repeat(40));
      
      const categoryFeatures = FEATURE_OPTIONS.filter(f => f.category === category);
      
      for (const feature of categoryFeatures) {
        logger.info(`\n${feature.name}:`);
        logger.info(`  ${feature.description}`);
        
        const response = await rl.question(
          `  ${feature.prompt} `,
          InputValidator.isValidYesNo,
          'Please enter y/yes or n/no'
        );
        
        (options as any)[feature.key] = InputValidator.parseYesNo(response);
        
        if ((options as any)[feature.key]) {
          logger.debug(`Enabled feature: ${feature.name}`);
        }
      }
    }

    // Handle conditional configurations
    if (options.includeLocalization) {
      logger.info('\nLocalization Configuration:');
      logger.info('-'.repeat(40));
      
      const locales = await rl.question(
        'Enter locales (comma-separated, e.g., en,es,fr): ',
        (input) => {
          const items = InputValidator.isValidCommaSeparated(input);
          return items.length > 0;
        },
        'Please enter at least one locale (e.g., en,es,fr)'
      );
      
      options.locales = InputValidator.isValidCommaSeparated(locales);
      logger.info(`Configured locales: ${options.locales.join(', ')}`);
    }

    if (options.includePermissions) {
      logger.info('\nPermission Configuration:');
      logger.info('-'.repeat(40));
      
      const roles = await rl.question(
        'Enter roles (comma-separated, e.g., admin,user,editor): ',
        (input) => {
          const items = InputValidator.isValidCommaSeparated(input);
          return items.length > 0;
        },
        'Please enter at least one role (e.g., admin,user,editor)'
      );
      
      options.roles = InputValidator.isValidCommaSeparated(roles);
      logger.info(`Configured roles: ${options.roles.join(', ')}`);
    }

  rl.close();
    logger.success('Feature configuration completed');
  return options;
  } catch (error) {
    logger.error('Error during feature configuration', error);
    rl.close();
    throw error;
  }
}

export async function promptForMetadataFile(): Promise<string | null> {
  logger.info('Starting metadata file selection');
  
  const rl = new EnhancedReadline();

  try {
    logger.info('\n' + '='.repeat(60));
    logger.info('Metadata Configuration File');
    logger.info('='.repeat(60));
    logger.info('\nA metadata file allows you to customize code generation with:');
    logger.info('• Field validation rules and constraints');
    logger.info('• UI hints and form layouts');
    logger.info('• API endpoint configurations');
    logger.info('• Role-based permissions');
    logger.info('• Localization settings');
    logger.info('• Custom business logic templates\n');

    const hasMetadata = await rl.question(
      'Do you have a metadata configuration file? (y/n): ',
      InputValidator.isValidYesNo,
      'Please enter y/yes or n/no'
    );

    if (InputValidator.parseYesNo(hasMetadata)) {
      const filePath = await rl.question(
        'Enter path to metadata file (JSON/YAML): ',
        InputValidator.isValidFilePath,
        'Please enter a valid file path that exists'
      );

      const resolvedPath = path.resolve(filePath);
      logger.info(`Metadata file selected: ${resolvedPath}`);
      
      rl.close();
      return resolvedPath;
    }

    logger.info('No metadata file selected, using default configuration');
    rl.close();
    return null;
  } catch (error) {
    logger.error('Error during metadata file selection', error);
    rl.close();
    throw error;
  }
}

export function displayFeatureSummary(options: GeneratorOptions): void {
  logger.info('Displaying feature configuration summary');
  
  logger.info('\n' + '='.repeat(60));
  logger.info('Selected Features Summary');
  logger.info('='.repeat(60));

  // Group features by category for better display
  const categories = [
    {
      name: 'Data Validation & Modeling',
      features: [
        { name: 'Field Validation', enabled: options.includeValidation },
        { name: 'Database Relations', enabled: options.includeRelations }
      ]
    },
    {
      name: 'Security & Permissions',
      features: [
        { name: 'Role-Based Permissions', enabled: options.includePermissions }
      ]
    },
    {
      name: 'User Interface',
      features: [
        { name: 'UI Hints & Layouts', enabled: options.includeUIHints }
      ]
    },
    {
      name: 'API Development',
      features: [
        { name: 'API Endpoints', enabled: options.includeAPIEndpoints }
      ]
    },
    {
      name: 'Testing & Development',
      features: [
        { name: 'Seed Data', enabled: options.includeSeedData },
        { name: 'Unit Tests', enabled: options.generateTests }
      ]
    },
    {
      name: 'Business Logic',
      features: [
        { name: 'Custom Business Logic', enabled: options.includeBusinessLogic }
      ]
    },
    {
      name: 'Localization',
      features: [
        { name: 'Internationalization', enabled: options.includeLocalization }
      ]
    },
    {
      name: 'Documentation & Database',
      features: [
        { name: 'Documentation', enabled: options.generateDocs },
        { name: 'Database Migrations', enabled: options.generateMigration }
      ]
    }
  ];

  categories.forEach(category => {
    logger.info(`\n${category.name}:`);
    logger.info('-'.repeat(40));
    
    category.features.forEach(feature => {
      const status = feature.enabled ? 'Yes' : 'No';
      logger.info(`  ${status} ${feature.name}`);
    });
  });

  // Display conditional configurations
  if (options.includeLocalization && options.locales.length > 0) {
    logger.info(`\nConfigured Locales: ${options.locales.join(', ')}`);
  }
  
  if (options.includePermissions && options.roles.length > 0) {
    logger.info(`Configured Roles: ${options.roles.join(', ')}`);
  }

  // Display generation statistics
  const enabledFeatures = Object.values(options).filter(value => 
    typeof value === 'boolean' && value === true
  ).length;
  
  logger.info('\n' + '='.repeat(60));
  logger.info(`Generation Statistics:`);
  logger.info(`   • Total features enabled: ${enabledFeatures}`);
  logger.info(`   • Estimated generation time: ${enabledFeatures * 2}-${enabledFeatures * 5} seconds`);
  logger.info(`   • Output complexity: ${enabledFeatures > 5 ? 'High' : enabledFeatures > 3 ? 'Medium' : 'Low'}`);
  logger.info('='.repeat(60));

  logger.success('Feature summary displayed successfully');
}

// Additional utility functions for enhanced console experience
export function displayWelcomeMessage(): void {
  logger.info('\n' + '='.repeat(80));
  logger.info(Colors.rainbow('Welcome to Modesy - Multi-Language Code Generator'));
  logger.info('='.repeat(80));
  logger.info(Colors.highlight('Written by Kudah Ndhlovu'));
  logger.info(Colors.muted('Version 1.0.0 | MIT License'));
  logger.info('='.repeat(80));
  logger.info('Application started');
}

export function displayGenerationProgress(current: number, total: number, item: string): void {
  logger.progress(`Generating ${item}`, current, total);
}

export function displayGenerationComplete(outputDir: string, languageCount: number, fileCount: number): void {
  logger.info('\n' + '='.repeat(60));
  logger.info(Colors.success('Code Generation Complete!'));
  logger.info('='.repeat(60));
  logger.info(Colors.highlight(`Output Directory: ${outputDir}`));
  logger.info(Colors.highlight(`Languages Generated: ${languageCount}`));
  logger.info(Colors.highlight(`Files Created: ${fileCount}`));
  logger.info('='.repeat(60));
  logger.success('Code generation completed successfully');
}

export function displayError(error: string, details?: any): void {
  logger.error('\n' + '='.repeat(60));
  logger.error(Colors.error('Generation Error'));
  logger.error('='.repeat(60));
  logger.error(Colors.error(`Error: ${error}`));
  if (details) {
    logger.error(Colors.muted(`Details: ${JSON.stringify(details, null, 2)}`));
  }
  logger.error('='.repeat(60));
  logger.error('Code generation failed', { error, details });
}

export function displayLogFileInfo(): void {
  const logPaths = logger.getLogPaths();
  logger.info('\n' + '='.repeat(60));
  logger.info('Log Files Information');
  logger.info('='.repeat(60));
  logger.info(`Logs Directory: ${logPaths.logsDirectory}`);
  logger.info(`All Logs: ${logPaths.allLogs}`);
  logger.info(`Error Logs: ${logPaths.errorLogs}`);
  logger.info('='.repeat(60));
}
