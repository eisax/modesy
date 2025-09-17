/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * Config command to manage configuration settings
 */

import { Command, Flags } from '@oclif/core';
import { logger } from '../logger';
import * as fs from 'fs';
import * as path from 'path';

export default class Config extends Command {
  static description = 'Manage configuration settings and metadata';

  static examples = [
    '$ modesy config init',
    '$ modesy config show',
    '$ modesy config validate config.json',
    '$ modesy config template > my-config.json',
  ];

  static flags = {
    version: Flags.version({ char: 'v' }),
    help: Flags.help({ char: 'h' }),
    json: Flags.boolean({
      char: 'j',
      description: 'Output results in JSON format',
      default: false,
    }),
    output: Flags.string({
      char: 'o',
      description: 'Output file for generated configuration',
    }),
    action: Flags.string({
      char: 'a',
      description: 'Action to perform (init, show, validate, template)',
      required: true,
      options: ['init', 'show', 'validate', 'template'],
    }),
    file: Flags.string({
      char: 'f',
      description: 'Configuration file path (for validate action)',
    }),
  };

  async run(): Promise<void> {
    const { args, flags } = await this.parse(Config);

    try {
      switch (flags.action) {
        case 'init':
          await this.initConfig(flags);
          break;
        case 'show':
          await this.showConfig(flags);
          break;
        case 'validate':
          await this.validateConfig(flags.file!, flags);
          break;
        case 'template':
          await this.generateTemplate(flags);
          break;
        default:
          this.error(`Unknown action: ${flags.action}`);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      this.error(`Failed to ${args.action} config: ${errorMessage}`);
    }
  }

  private async initConfig(flags: any): Promise<void> {
    const configPath = path.join(process.cwd(), 'modesy-config.json');
    
    if (fs.existsSync(configPath)) {
      if (flags.json) {
        this.log(JSON.stringify({ 
          error: 'Configuration file already exists', 
          path: configPath,
          success: false 
        }));
        return;
      }
      logger.warn(`Configuration file already exists: ${configPath}`);
      return;
    }

    const defaultConfig = {
      project: {
        name: "MyProject",
        version: "1.0.0",
        description: "Generated with Modesy"
      },
      generation: {
        includeValidation: true,
        includeUIHints: true,
        includeRelations: true,
        includePermissions: false,
        includeLocalization: false,
        includeSeedData: false
      },
      output: {
        directory: "./output",
        createSubdirectories: true,
        overwriteExisting: false
      },
      logging: {
        level: "info",
        enableFileLogging: true,
        logDirectory: "./logs"
      }
    };

    fs.writeFileSync(configPath, JSON.stringify(defaultConfig, null, 2));

    if (flags.json) {
      this.log(JSON.stringify({ 
        success: true, 
        path: configPath,
        message: 'Configuration file created successfully'
      }));
      return;
    }

    logger.success(`Configuration file created: ${configPath}`);
    logger.info('You can now customize the configuration and use it with:');
    logger.info(`$ modesy generate schema.sql dart --metadata ${configPath}`);
  }

  private async showConfig(flags: any): Promise<void> {
    const configPath = path.join(process.cwd(), 'modesy-config.json');
    
    if (!fs.existsSync(configPath)) {
      if (flags.json) {
        this.log(JSON.stringify({ 
          error: 'No configuration file found', 
          path: configPath,
          success: false 
        }));
        return;
      }
      logger.warn(`No configuration file found: ${configPath}`);
      logger.info('Run "modesy config init" to create a default configuration file');
      return;
    }

    const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));

    if (flags.json) {
      this.log(JSON.stringify({ config, success: true }));
      return;
    }

    logger.info('\n' + '='.repeat(60));
    logger.info('Current Configuration');
    logger.info('='.repeat(60));
    logger.info(JSON.stringify(config, null, 2));
  }

  private async validateConfig(filePath: string, flags: any): Promise<void> {
    if (!filePath) {
      this.error('File path is required for validate action');
    }

    if (!fs.existsSync(filePath)) {
      if (flags.json) {
        this.log(JSON.stringify({ 
          error: 'Configuration file not found', 
          path: filePath,
          success: false 
        }));
        return;
      }
      this.error(`Configuration file not found: ${filePath}`);
    }

    try {
      const content = fs.readFileSync(filePath, 'utf8');
      const config = JSON.parse(content);

      // Basic validation
      const errors = [];
      const warnings = [];

      if (!config.project) {
        errors.push('Missing "project" section');
      } else {
        if (!config.project.name) errors.push('Missing "project.name"');
        if (!config.project.version) errors.push('Missing "project.version"');
      }

      if (!config.generation) {
        errors.push('Missing "generation" section');
      }

      if (!config.output) {
        warnings.push('Missing "output" section - will use defaults');
      }

      const isValid = errors.length === 0;

      if (flags.json) {
        this.log(JSON.stringify({ 
          valid: isValid,
          errors,
          warnings,
          success: true 
        }));
        return;
      }

      logger.info('\n' + '='.repeat(60));
      logger.info('Configuration Validation');
      logger.info('='.repeat(60));
      
      if (isValid) {
        logger.success('Configuration is valid');
      } else {
        logger.error('Configuration has errors:');
        errors.forEach(error => logger.error(`  - ${error}`));
      }

      if (warnings.length > 0) {
        logger.warn('Warnings:');
        warnings.forEach(warning => logger.warn(`  - ${warning}`));
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      
      if (flags.json) {
        this.log(JSON.stringify({ 
          error: `Invalid JSON: ${errorMessage}`, 
          success: false 
        }));
        return;
      }
      
      this.error(`Invalid JSON configuration: ${errorMessage}`);
    }
  }

  private async generateTemplate(flags: any): Promise<void> {
    const template = {
      project: {
        name: "MyProject",
        version: "1.0.0",
        description: "Generated with Modesy"
      },
      generation: {
        includeValidation: true,
        includeUIHints: true,
        includeRelations: true,
        includePermissions: false,
        includeAPIEndpoints: true,
        includeSeedData: false,
        includeBusinessLogic: false,
        includeLocalization: false,
        generateTests: false,
        generateDocs: true,
        generateMigration: true
      },
      output: {
        directory: "./output",
        createSubdirectories: true,
        overwriteExisting: false
      },
      logging: {
        level: "info",
        enableFileLogging: true,
        logDirectory: "./logs"
      },
      tables: {
        "users": {
          validation: {
            "email": "required|email",
            "username": "required|min:3|max:20"
          },
          uiHints: {
            "email": "email",
            "password": "password"
          }
        }
      }
    };

    const output = JSON.stringify(template, null, 2);

    if (flags.output) {
      fs.writeFileSync(flags.output, output);
      
      if (flags.json) {
        this.log(JSON.stringify({ 
          success: true, 
          output: flags.output,
          message: 'Template written to file'
        }));
        return;
      }
      
      logger.success(`Template written to: ${flags.output}`);
    } else {
      if (flags.json) {
        this.log(JSON.stringify({ template, success: true }));
        return;
      }
      
      this.log(output);
    }
  }
}
