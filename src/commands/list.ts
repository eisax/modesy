/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * List command to show supported languages and features
 */

import { Command, Flags } from '@oclif/core';
import { logger } from '../logger';

export default class List extends Command {
  static description = 'List supported programming languages and features';

  static examples = [
    '$ modesy list languages',
    '$ modesy list features',
    '$ modesy list all',
  ];

  static flags = {
    version: Flags.version({ char: 'v' }),
    help: Flags.help({ char: 'h' }),
    json: Flags.boolean({
      char: 'j',
      description: 'Output results in JSON format',
      default: false,
    }),
  };

  static args = [
    {
      name: 'type',
      description: 'What to list (languages, features, all)',
      required: true,
      options: ['languages', 'features', 'all'],
    },
  ];

  async run(): Promise<void> {
    const { args, flags } = await this.parse(List);

    const languages = [
      { name: 'Dart/Flutter', id: 'dart', description: 'Mobile and web development with Flutter framework' },
      { name: 'TypeScript', id: 'typescript', description: 'Type-safe JavaScript for backend and full-stack development' },
      { name: 'JavaScript', id: 'javascript', description: 'Server-side JavaScript with Express.js framework' },
      { name: 'Kotlin', id: 'kotlin', description: 'Android development and JVM-based backend services' },
      { name: 'Swift', id: 'swift', description: 'iOS and macOS development with Vapor framework' },
      { name: 'Java', id: 'java', description: 'Enterprise applications with Spring Boot framework' },
      { name: 'C#', id: 'csharp', description: 'Cross-platform development with ASP.NET Core' },
      { name: 'Rust', id: 'rust', description: 'Systems programming with Actix-web framework' },
      { name: 'Go', id: 'go', description: 'Cloud-native applications with Gin framework' },
      { name: 'PHP', id: 'php', description: 'Web development with Laravel framework' },
      { name: 'Ruby', id: 'ruby', description: 'Web applications with Ruby on Rails framework' },
      { name: 'Python', id: 'python', description: 'Data science and web APIs with FastAPI framework' },
    ];

    const features = [
      { name: 'Field Validation', description: 'Generate validation rules and constraints for form fields' },
      { name: 'Database Relations', description: 'Generate foreign key relationships and associations' },
      { name: 'Role-Based Permissions', description: 'Generate role-based access control and authorization' },
      { name: 'UI Hints & Layouts', description: 'Generate form layouts and UI component specifications' },
      { name: 'API Endpoints', description: 'Generate RESTful API endpoint configurations' },
      { name: 'Seed Data', description: 'Generate realistic test data for development' },
      { name: 'Business Logic', description: 'Generate custom business rule templates' },
      { name: 'Internationalization', description: 'Generate multi-language support and i18n features' },
      { name: 'Unit Tests', description: 'Generate unit test files for generated code' },
      { name: 'Documentation', description: 'Generate API documentation and code comments' },
      { name: 'Database Migrations', description: 'Generate database migration scripts' },
    ];

    if (flags.json) {
      const result = {
        languages: args.type === 'languages' || args.type === 'all' ? languages : undefined,
        features: args.type === 'features' || args.type === 'all' ? features : undefined,
      };
      this.log(JSON.stringify(result, null, 2));
      return;
    }

    if (args.type === 'languages' || args.type === 'all') {
      logger.info('\n' + '='.repeat(60));
      logger.info('Supported Programming Languages');
      logger.info('='.repeat(60));
      
      languages.forEach((lang, index) => {
        logger.info(`${(index + 1).toString().padStart(2)}. ${lang.name}`);
        logger.info(`    ${lang.description}\n`);
      });
    }

    if (args.type === 'features' || args.type === 'all') {
      logger.info('\n' + '='.repeat(60));
      logger.info('Available Features');
      logger.info('='.repeat(60));
      
      features.forEach((feature, index) => {
        logger.info(`${(index + 1).toString().padStart(2)}. ${feature.name}`);
        logger.info(`    ${feature.description}\n`);
      });
    }

    if (args.type === 'all') {
      logger.info('\n' + '='.repeat(60));
      logger.info('Usage Examples');
      logger.info('='.repeat(60));
      logger.info('$ modesy generate schema.sql dart');
      logger.info('$ modesy generate schema.sql typescript --advanced');
      logger.info('$ modesy generate schema.sql all --output ./my-project');
      logger.info('$ modesy generate schema.sql kotlin --metadata config.json');
      logger.info('='.repeat(60));
    }
  }
}
