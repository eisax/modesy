#!/usr/bin/env node

/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * Simple CLI entry point with color grading
 */

import { logger } from './logger';
import { Colors } from './utils/colors';
import { displayWelcomeMessage, displayGenerationComplete, displayError } from './consoleInterface';
import { parseCreateTables } from './parser';
import * as fs from 'fs';
import * as path from 'path';

interface CliOptions {
  schema: string;
  language: string;
  output?: string;
  advanced?: boolean;
  verbose?: boolean;
  json?: boolean;
  help?: boolean;
}

class ModesyCLI {
  private options: CliOptions = {
    schema: '',
    language: '',
    output: './output',
    advanced: false,
    verbose: false,
    json: false,
    help: false,
  };

  constructor() {
    this.parseArgs();
  }

  private parseArgs(): void {
    const args = process.argv.slice(2);
    
    for (let i = 0; i < args.length; i++) {
      const arg = args[i];
      
      switch (arg) {
        case '--help':
        case '-h':
          this.options.help = true;
          break;
        case '--advanced':
        case '-a':
          this.options.advanced = true;
          break;
        case '--output':
        case '-o':
          this.options.output = args[++i] || './output';
          break;
        case '--verbose':
        case '-V':
          this.options.verbose = true;
          break;
        case '--json':
        case '-j':
          this.options.json = true;
          break;
        case '--version':
        case '-v':
          this.showVersion();
          process.exit(0);
          break;
        default:
          if (arg && !arg.startsWith('-')) {
            if (!this.options.schema) {
              this.options.schema = arg;
            } else if (!this.options.language) {
              this.options.language = arg;
            }
          }
          break;
      }
    }
  }

  private showVersion(): void {
    console.log(Colors.highlight('Modesy v1.0.0'));
    console.log(Colors.muted('Multi-Language Code Generator'));
    console.log(Colors.muted('Written by Kudah Ndhlovu'));
  }

  private showHelp(): void {
    console.log(Colors.rainbow('Modesy - Multi-Language Code Generator'));
    console.log(Colors.muted('Written by Kudah Ndhlovu\n'));
    
    console.log(Colors.bold('USAGE:'));
    console.log('  modesy <schema> [language] [options]\n');
    
    console.log(Colors.bold('ARGUMENTS:'));
    console.log('  schema     Path to SQL schema file');
    console.log('  language   Target programming language (optional - will prompt if not provided)\n');
    
    console.log(Colors.bold('OPTIONS:'));
    console.log('  -a, --advanced     Enable advanced mode with interactive configuration');
    console.log('  -o, --output       Output directory for generated code (default: ./output)');
    console.log('  -V, --verbose      Enable verbose logging');
    console.log('  -j, --json         Output results in JSON format');
    console.log('  -h, --help         Show this help message');
    console.log('  -v, --version      Show version information\n');
    
    console.log(Colors.bold('SUPPORTED LANGUAGES:'));
    const languages = ['dart', 'typescript', 'javascript', 'kotlin', 'swift', 'java', 'csharp', 'rust', 'go', 'php', 'ruby', 'python', 'all'];
    languages.forEach(lang => {
      console.log(`  ${Colors.languageName(lang)}`);
    });
    
    console.log(Colors.bold('\nEXAMPLES:'));
    console.log('  modesy schema.sql dart');
    console.log('  modesy schema.sql typescript --advanced');
    console.log('  modesy schema.sql all --output ./my-project');
    console.log('  modesy schema.sql kotlin --json');
    console.log('  modesy schema.sql                    # Interactive language selection');
  }

  private async selectLanguage(): Promise<string> {
    const readline = require('readline');
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    const languages = [
      { id: '1', name: 'dart', description: 'Dart/Flutter - Mobile and web development' },
      { id: '2', name: 'typescript', description: 'TypeScript - Web development with type safety' },
      { id: '3', name: 'javascript', description: 'JavaScript - Web development' },
      { id: '4', name: 'kotlin', description: 'Kotlin - Android and JVM development' },
      { id: '5', name: 'swift', description: 'Swift - iOS and macOS development' },
      { id: '6', name: 'java', description: 'Java - Enterprise and Android development' },
      { id: '7', name: 'csharp', description: 'C# - .NET development' },
      { id: '8', name: 'rust', description: 'Rust - Systems programming' },
      { id: '9', name: 'go', description: 'Go - Cloud and microservices' },
      { id: '10', name: 'php', description: 'PHP - Web development' },
      { id: '11', name: 'ruby', description: 'Ruby - Web development' },
      { id: '12', name: 'python', description: 'Python - Data science and web development' },
      { id: '13', name: 'all', description: 'All Languages - Generate code for all supported languages' }
    ];

    return new Promise((resolve) => {
      console.log(Colors.rainbow('\n🎯 Language Selection'));
      console.log(Colors.muted('Please select a programming language to generate code for:\n'));

      languages.forEach(lang => {
        console.log(`${Colors.highlight(lang.id.padStart(2))}. ${Colors.languageName(lang.name)}`);
        console.log(`    ${Colors.muted(lang.description)}\n`);
      });

      console.log(Colors.muted('Enter the number of your choice (or press Ctrl+C to cancel):'));

      rl.question('> ', (answer: string) => {
        rl.close();
        
        const selectedLang = languages.find(lang => lang.id === answer.trim());
        
        if (selectedLang) {
          console.log(Colors.success(`✓ Selected: ${selectedLang.name}`));
          resolve(selectedLang.name);
        } else {
          console.log(Colors.error('Invalid selection. Please run the command again.'));
          process.exit(1);
        }
      });
    });
  }

  async run(): Promise<void> {
    if (this.options.help) {
      this.showHelp();
      return;
    }

    if (!this.options.schema) {
      console.log(Colors.error('Error: Schema file is required'));
      console.log(Colors.muted('Use --help for more information'));
      process.exit(1);
    }

    // If no language is provided, show interactive selection
    if (!this.options.language) {
      this.options.language = await this.selectLanguage();
    }

    try {
      // Set log level based on verbose flag
      if (this.options.verbose) {
        logger.setLevel('debug');
      }

      // Display welcome message
      if (!this.options.json) {
        displayWelcomeMessage();
      }

      // Validate schema file
      if (!fs.existsSync(this.options.schema)) {
        const error = `SQL file not found: ${this.options.schema}`;
        if (this.options.json) {
          console.log(JSON.stringify({ error, success: false }));
          return;
        }
        displayError(error);
        process.exit(1);
      }

      // Read and parse SQL schema
      logger.info('Processing SQL file: ' + this.options.schema);
      const sqlContent = fs.readFileSync(this.options.schema, 'utf8');
      const tables = parseCreateTables(sqlContent);

      if (tables.length === 0) {
        const error = 'No tables found in SQL schema';
        if (this.options.json) {
          console.log(JSON.stringify({ error, success: false }));
          return;
        }
        displayError(error);
        process.exit(1);
      }

      logger.info(`Found ${tables.length} tables in schema`);

      // Set up output directory with versioning
      const outRoot = path.resolve(this.options.output || './output');
      if (!fs.existsSync(outRoot)) {
        fs.mkdirSync(outRoot, { recursive: true });
      }

      // Implement versioning system
      const versions = fs.readdirSync(outRoot).filter((f: string) => f.startsWith("v"));
      const newVersion = versions.length === 0 ? 1 : Math.max(...versions.map((v: string) => parseInt(v.slice(1)))) + 1;
      const outputDir = path.join(outRoot, `v${newVersion}`);
      fs.mkdirSync(outputDir, { recursive: true });
      logger.info(`Created output directory: ${outputDir}`);

      // Generate code based on language
      const language = this.options.language.toLowerCase();
      const supportedLanguages = ['dart', 'typescript', 'javascript', 'kotlin', 'swift', 'java', 'csharp', 'rust', 'go', 'php', 'ruby', 'python', 'all'];

      if (!supportedLanguages.includes(language)) {
        const error = `Unsupported language: ${language}. Supported languages: ${supportedLanguages.join(', ')}`;
        if (this.options.json) {
          console.log(JSON.stringify({ error, success: false }));
          return;
        }
        displayError(error);
        process.exit(1);
      }

      // Use the existing generation logic
      logger.info(`Generating ${language} code`);
      
      // Import the generation functions for all languages
      const { generateDartModel } = await import('./generators/infrastructure/adapters/dart/DartModelGenerator');
      const { generateController } = await import('./generators/infrastructure/adapters/dart/DartControllerGenerator');
      const { generateRepository } = await import('./generators/infrastructure/adapters/dart/DartRepositoryGenerator');
      const { generateFlutterView } = await import('./generators/infrastructure/adapters/dart/DartViewGenerator');
      
      const { generateTSModel } = await import('./generators/infrastructure/adapters/typescript/TypeScriptModelGenerator');
      const { generateTSController } = await import('./generators/infrastructure/adapters/typescript/TypeScriptControllerGenerator');
      const { generateTSRepository } = await import('./generators/infrastructure/adapters/typescript/TypeScriptRepositoryGenerator');
      
      const { generateJSModel } = await import('./generators/infrastructure/adapters/javascript/JavaScriptModelGenerator');
      const { generateJSController } = await import('./generators/infrastructure/adapters/javascript/JavaScriptControllerGenerator');
      const { generateJSRepository } = await import('./generators/infrastructure/adapters/javascript/JavaScriptRepositoryGenerator');
      
      const { generateKotlinModel } = await import('./generators/infrastructure/adapters/kotlin/KotlinModelGenerator');
      const { generateKotlinController } = await import('./generators/infrastructure/adapters/kotlin/KotlinControllerGenerator');
      const { generateKotlinRepository } = await import('./generators/infrastructure/adapters/kotlin/KotlinRepositoryGenerator');
      
      const { generateSwiftModel } = await import('./generators/infrastructure/adapters/swift/SwiftModelGenerator');
      const { generateSwiftController } = await import('./generators/infrastructure/adapters/swift/SwiftControllerGenerator');
      const { generateSwiftRepository } = await import('./generators/infrastructure/adapters/swift/SwiftRepositoryGenerator');
      
      const { generateJavaModel } = await import('./generators/infrastructure/adapters/java/JavaModelGenerator');
      const { generateJavaController } = await import('./generators/infrastructure/adapters/java/JavaControllerGenerator');
      const { generateJavaRepository } = await import('./generators/infrastructure/adapters/java/JavaRepositoryGenerator');
      
      const { generateCSharpModel } = await import('./generators/infrastructure/adapters/csharp/CSharpModelGenerator');
      const { generateCSharpController } = await import('./generators/infrastructure/adapters/csharp/CSharpControllerGenerator');
      const { generateCSharpRepository } = await import('./generators/infrastructure/adapters/csharp/CSharpRepositoryGenerator');
      
      const { generateRustModel } = await import('./generators/infrastructure/adapters/rust/RustModelGenerator');
      const { generateRustController } = await import('./generators/infrastructure/adapters/rust/RustControllerGenerator');
      const { generateRustRepository } = await import('./generators/infrastructure/adapters/rust/RustRepositoryGenerator');
      
      const { generateGoModel } = await import('./generators/infrastructure/adapters/go/GoModelGenerator');
      const { generateGoController } = await import('./generators/infrastructure/adapters/go/GoControllerGenerator');
      const { generateGoRepository } = await import('./generators/infrastructure/adapters/go/GoRepositoryGenerator');
      
      const { generatePHMModel } = await import('./generators/infrastructure/adapters/php/PhpModelGenerator');
      const { generatePHPController } = await import('./generators/infrastructure/adapters/php/PhpControllerGenerator');
      const { generatePHPRepository } = await import('./generators/infrastructure/adapters/php/PhpRepositoryGenerator');
      
      const { generateRubyModel } = await import('./generators/infrastructure/adapters/ruby/RubyModelGenerator');
      const { generateRubyController } = await import('./generators/infrastructure/adapters/ruby/RubyControllerGenerator');
      const { generateRubyRepository } = await import('./generators/infrastructure/adapters/ruby/RubyRepositoryGenerator');
      
      const { generatePythonModel } = await import('./generators/infrastructure/adapters/python/PythonModelGenerator');
      const { generatePythonController } = await import('./generators/infrastructure/adapters/python/PythonControllerGenerator');
      const { generatePythonRepository } = await import('./generators/infrastructure/adapters/python/PythonRepositoryGenerator');
      
      // Advanced features
      const { generateProto } = await import('./generators/infrastructure/adapters/common/ProtoGenerator');
      const { generateSeedData, generateSeedDataForLanguage } = await import('./generators/infrastructure/adapters/common/SeedDataGenerator');
      const { generateEnhancedDartModel } = await import('./generators/infrastructure/adapters/dart/EnhancedDartModelGenerator');
      const { generateEnhancedFlutterView } = await import('./generators/infrastructure/adapters/dart/EnhancedFlutterViewGenerator');
      
      let filesGenerated = 0;
      let languagesGenerated = 1;
      
      // Create language-specific directories
      const languageDir = path.join(outputDir, language);
      if (!fs.existsSync(languageDir)) {
        fs.mkdirSync(languageDir, { recursive: true });
      }
      
      // Generate code based on language
      if (language === 'all') {
        // Generate for all supported languages
        const allLanguages = ['dart', 'typescript', 'javascript', 'kotlin', 'swift', 'java', 'csharp', 'rust', 'go', 'php', 'ruby', 'python'];
        let totalLanguagesGenerated = 0;
        
        for (const lang of allLanguages) {
          const langDir = path.join(outputDir, lang);
          if (!fs.existsSync(langDir)) {
            fs.mkdirSync(langDir, { recursive: true });
          }
          
          if (lang === 'dart') {
            const modelDir = path.join(langDir, 'models');
            const controllerDir = path.join(langDir, 'controllers');
            const repositoryDir = path.join(langDir, 'repositories');
            const viewDir = path.join(langDir, 'views');
            const protoDir = path.join(langDir, 'protos');
            const seedDir = path.join(langDir, 'seeds');
            
            [modelDir, controllerDir, repositoryDir, viewDir, protoDir, seedDir].forEach(dir => {
              if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
              }
            });
            
            for (const table of tables) {
              fs.writeFileSync(path.join(modelDir, `${table.name}_model.dart`), generateDartModel(table));
              fs.writeFileSync(path.join(controllerDir, `${table.name}_controller.dart`), generateController(table));
              fs.writeFileSync(path.join(repositoryDir, `${table.name}_repository.dart`), generateRepository(table));
              fs.writeFileSync(path.join(viewDir, `${table.name}_view.dart`), generateFlutterView(table));
              fs.writeFileSync(path.join(protoDir, `${table.name}.proto`), generateProto(table));
              fs.writeFileSync(path.join(seedDir, `${table.name}_seed.dart`), generateSeedData(table));
              filesGenerated += 6;
            }
            totalLanguagesGenerated++;
          } else if (lang === 'typescript') {
            const modelDir = path.join(langDir, 'models');
            const controllerDir = path.join(langDir, 'controllers');
            const repositoryDir = path.join(langDir, 'repositories');
            const protoDir = path.join(langDir, 'protos');
            const seedDir = path.join(langDir, 'seeds');
            
            [modelDir, controllerDir, repositoryDir, protoDir, seedDir].forEach(dir => {
              if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
              }
            });
            
            for (const table of tables) {
              fs.writeFileSync(path.join(modelDir, `${table.name}.model.ts`), generateTSModel(table));
              fs.writeFileSync(path.join(controllerDir, `${table.name}.controller.ts`), generateTSController(table));
              fs.writeFileSync(path.join(repositoryDir, `${table.name}.repository.ts`), generateTSRepository(table));
              fs.writeFileSync(path.join(protoDir, `${table.name}.proto`), generateProto(table));
              fs.writeFileSync(path.join(seedDir, `${table.name}.seed.ts`), generateSeedDataForLanguage(table, undefined, 'typescript'));
              filesGenerated += 5;
            }
            totalLanguagesGenerated++;
          } else if (lang === 'javascript') {
            const modelDir = path.join(langDir, 'models');
            const controllerDir = path.join(langDir, 'controllers');
            const repositoryDir = path.join(langDir, 'repositories');
            const protoDir = path.join(langDir, 'protos');
            const seedDir = path.join(langDir, 'seeds');
            
            [modelDir, controllerDir, repositoryDir, protoDir, seedDir].forEach(dir => {
              if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
              }
            });
            
            for (const table of tables) {
              fs.writeFileSync(path.join(modelDir, `${table.name}.model.js`), generateJSModel(table));
              fs.writeFileSync(path.join(controllerDir, `${table.name}.controller.js`), generateJSController(table));
              fs.writeFileSync(path.join(repositoryDir, `${table.name}.repository.js`), generateJSRepository(table));
              fs.writeFileSync(path.join(protoDir, `${table.name}.proto`), generateProto(table));
              fs.writeFileSync(path.join(seedDir, `${table.name}.seed.js`), generateSeedDataForLanguage(table, undefined, 'javascript'));
              filesGenerated += 5;
            }
            totalLanguagesGenerated++;
          } else if (lang === 'kotlin') {
            const modelDir = path.join(langDir, 'models');
            const controllerDir = path.join(langDir, 'controllers');
            const repositoryDir = path.join(langDir, 'repositories');
            const protoDir = path.join(langDir, 'protos');
            const seedDir = path.join(langDir, 'seeds');
            
            [modelDir, controllerDir, repositoryDir, protoDir, seedDir].forEach(dir => {
              if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
              }
            });
            
            for (const table of tables) {
              fs.writeFileSync(path.join(modelDir, `${table.name}.kt`), generateKotlinModel(table));
              fs.writeFileSync(path.join(controllerDir, `${table.name}Controller.kt`), generateKotlinController(table));
              fs.writeFileSync(path.join(repositoryDir, `${table.name}Repository.kt`), generateKotlinRepository(table));
              fs.writeFileSync(path.join(protoDir, `${table.name}.proto`), generateProto(table));
              fs.writeFileSync(path.join(seedDir, `${table.name}.seed.kt`), generateSeedDataForLanguage(table, undefined, 'kotlin'));
              filesGenerated += 5;
            }
            totalLanguagesGenerated++;
          } else if (lang === 'swift') {
            const modelDir = path.join(langDir, 'models');
            const controllerDir = path.join(langDir, 'controllers');
            const repositoryDir = path.join(langDir, 'repositories');
            const protoDir = path.join(langDir, 'protos');
            const seedDir = path.join(langDir, 'seeds');
            
            [modelDir, controllerDir, repositoryDir, protoDir, seedDir].forEach(dir => {
              if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
              }
            });
            
            for (const table of tables) {
              fs.writeFileSync(path.join(modelDir, `${table.name}.swift`), generateSwiftModel(table));
              fs.writeFileSync(path.join(controllerDir, `${table.name}Controller.swift`), generateSwiftController(table));
              fs.writeFileSync(path.join(repositoryDir, `${table.name}Repository.swift`), generateSwiftRepository(table));
              fs.writeFileSync(path.join(protoDir, `${table.name}.proto`), generateProto(table));
              fs.writeFileSync(path.join(seedDir, `${table.name}.seed.swift`), generateSeedDataForLanguage(table, undefined, 'swift'));
              filesGenerated += 5;
            }
            totalLanguagesGenerated++;
          } else if (lang === 'java') {
            const modelDir = path.join(langDir, 'models');
            const controllerDir = path.join(langDir, 'controllers');
            const repositoryDir = path.join(langDir, 'repositories');
            const protoDir = path.join(langDir, 'protos');
            const seedDir = path.join(langDir, 'seeds');
            
            [modelDir, controllerDir, repositoryDir, protoDir, seedDir].forEach(dir => {
              if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
              }
            });
            
            for (const table of tables) {
              fs.writeFileSync(path.join(modelDir, `${table.name}.java`), generateJavaModel(table));
              fs.writeFileSync(path.join(controllerDir, `${table.name}Controller.java`), generateJavaController(table));
              fs.writeFileSync(path.join(repositoryDir, `${table.name}Repository.java`), generateJavaRepository(table));
              fs.writeFileSync(path.join(protoDir, `${table.name}.proto`), generateProto(table));
              fs.writeFileSync(path.join(seedDir, `${table.name}.seed.java`), generateSeedDataForLanguage(table, undefined, 'java'));
              filesGenerated += 5;
            }
            totalLanguagesGenerated++;
          } else if (lang === 'csharp') {
            const modelDir = path.join(langDir, 'models');
            const controllerDir = path.join(langDir, 'controllers');
            const repositoryDir = path.join(langDir, 'repositories');
            const protoDir = path.join(langDir, 'protos');
            const seedDir = path.join(langDir, 'seeds');
            
            [modelDir, controllerDir, repositoryDir, protoDir, seedDir].forEach(dir => {
              if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
              }
            });
            
            for (const table of tables) {
              fs.writeFileSync(path.join(modelDir, `${table.name}.cs`), generateCSharpModel(table));
              fs.writeFileSync(path.join(controllerDir, `${table.name}Controller.cs`), generateCSharpController(table));
              fs.writeFileSync(path.join(repositoryDir, `${table.name}Repository.cs`), generateCSharpRepository(table));
              fs.writeFileSync(path.join(protoDir, `${table.name}.proto`), generateProto(table));
              fs.writeFileSync(path.join(seedDir, `${table.name}.seed.cs`), generateSeedDataForLanguage(table, undefined, 'csharp'));
              filesGenerated += 5;
            }
            totalLanguagesGenerated++;
          } else if (lang === 'rust') {
            const modelDir = path.join(langDir, 'models');
            const controllerDir = path.join(langDir, 'controllers');
            const repositoryDir = path.join(langDir, 'repositories');
            const protoDir = path.join(langDir, 'protos');
            const seedDir = path.join(langDir, 'seeds');
            
            [modelDir, controllerDir, repositoryDir, protoDir, seedDir].forEach(dir => {
              if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
              }
            });
            
            for (const table of tables) {
              fs.writeFileSync(path.join(modelDir, `${table.name}.rs`), generateRustModel(table));
              fs.writeFileSync(path.join(controllerDir, `${table.name}_controller.rs`), generateRustController(table));
              fs.writeFileSync(path.join(repositoryDir, `${table.name}_repository.rs`), generateRustRepository(table));
              fs.writeFileSync(path.join(protoDir, `${table.name}.proto`), generateProto(table));
              fs.writeFileSync(path.join(seedDir, `${table.name}.seed.rs`), generateSeedDataForLanguage(table, undefined, 'rust'));
              filesGenerated += 5;
            }
            totalLanguagesGenerated++;
          } else if (lang === 'go') {
            const modelDir = path.join(langDir, 'models');
            const controllerDir = path.join(langDir, 'controllers');
            const repositoryDir = path.join(langDir, 'repositories');
            const protoDir = path.join(langDir, 'protos');
            const seedDir = path.join(langDir, 'seeds');
            
            [modelDir, controllerDir, repositoryDir, protoDir, seedDir].forEach(dir => {
              if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
              }
            });
            
            for (const table of tables) {
              fs.writeFileSync(path.join(modelDir, `${table.name}.go`), generateGoModel(table));
              fs.writeFileSync(path.join(controllerDir, `${table.name}_controller.go`), generateGoController(table));
              fs.writeFileSync(path.join(repositoryDir, `${table.name}_repository.go`), generateGoRepository(table));
              fs.writeFileSync(path.join(protoDir, `${table.name}.proto`), generateProto(table));
              fs.writeFileSync(path.join(seedDir, `${table.name}.seed.go`), generateSeedDataForLanguage(table, undefined, 'go'));
              filesGenerated += 5;
            }
            totalLanguagesGenerated++;
          } else if (lang === 'php') {
            const modelDir = path.join(langDir, 'models');
            const controllerDir = path.join(langDir, 'controllers');
            const repositoryDir = path.join(langDir, 'repositories');
            const protoDir = path.join(langDir, 'protos');
            const seedDir = path.join(langDir, 'seeds');
            
            [modelDir, controllerDir, repositoryDir, protoDir, seedDir].forEach(dir => {
              if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
              }
            });
            
            for (const table of tables) {
              fs.writeFileSync(path.join(modelDir, `${table.name}.php`), generatePHMModel(table));
              fs.writeFileSync(path.join(controllerDir, `${table.name}Controller.php`), generatePHPController(table));
              fs.writeFileSync(path.join(repositoryDir, `${table.name}Repository.php`), generatePHPRepository(table));
              fs.writeFileSync(path.join(protoDir, `${table.name}.proto`), generateProto(table));
              fs.writeFileSync(path.join(seedDir, `${table.name}.seed.php`), generateSeedDataForLanguage(table, undefined, 'php'));
              filesGenerated += 5;
            }
            totalLanguagesGenerated++;
          } else if (lang === 'ruby') {
            const modelDir = path.join(langDir, 'models');
            const controllerDir = path.join(langDir, 'controllers');
            const repositoryDir = path.join(langDir, 'repositories');
            const protoDir = path.join(langDir, 'protos');
            const seedDir = path.join(langDir, 'seeds');
            
            [modelDir, controllerDir, repositoryDir, protoDir, seedDir].forEach(dir => {
              if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
              }
            });
            
            for (const table of tables) {
              fs.writeFileSync(path.join(modelDir, `${table.name}.rb`), generateRubyModel(table));
              fs.writeFileSync(path.join(controllerDir, `${table.name}_controller.rb`), generateRubyController(table));
              fs.writeFileSync(path.join(repositoryDir, `${table.name}_repository.rb`), generateRubyRepository(table));
              fs.writeFileSync(path.join(protoDir, `${table.name}.proto`), generateProto(table));
              fs.writeFileSync(path.join(seedDir, `${table.name}.seed.rb`), generateSeedDataForLanguage(table, undefined, 'ruby'));
              filesGenerated += 5;
            }
            totalLanguagesGenerated++;
          } else if (lang === 'python') {
            const modelDir = path.join(langDir, 'models');
            const controllerDir = path.join(langDir, 'controllers');
            const repositoryDir = path.join(langDir, 'repositories');
            const protoDir = path.join(langDir, 'protos');
            const seedDir = path.join(langDir, 'seeds');
            
            [modelDir, controllerDir, repositoryDir, protoDir, seedDir].forEach(dir => {
              if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
              }
            });
            
            for (const table of tables) {
              fs.writeFileSync(path.join(modelDir, `${table.name}.py`), generatePythonModel(table));
              fs.writeFileSync(path.join(controllerDir, `${table.name}_controller.py`), generatePythonController(table));
              fs.writeFileSync(path.join(repositoryDir, `${table.name}_repository.py`), generatePythonRepository(table));
              fs.writeFileSync(path.join(protoDir, `${table.name}.proto`), generateProto(table));
              fs.writeFileSync(path.join(seedDir, `${table.name}.seed.py`), generateSeedDataForLanguage(table, undefined, 'python'));
              filesGenerated += 5;
            }
            totalLanguagesGenerated++;
          }
        }
        
        // Update the languages generated count
        languagesGenerated = totalLanguagesGenerated;
      } else if (language === 'dart') {
        const modelDir = path.join(languageDir, 'models');
        const controllerDir = path.join(languageDir, 'controllers');
        const repositoryDir = path.join(languageDir, 'repositories');
        const viewDir = path.join(languageDir, 'views');
        const protoDir = path.join(languageDir, 'protos');
        const seedDir = path.join(languageDir, 'seeds');
        
        [modelDir, controllerDir, repositoryDir, viewDir, protoDir, seedDir].forEach(dir => {
          if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
          }
        });
        
        for (const table of tables) {
          fs.writeFileSync(path.join(modelDir, `${table.name}_model.dart`), generateDartModel(table));
          fs.writeFileSync(path.join(controllerDir, `${table.name}_controller.dart`), generateController(table));
          fs.writeFileSync(path.join(repositoryDir, `${table.name}_repository.dart`), generateRepository(table));
          fs.writeFileSync(path.join(viewDir, `${table.name}_view.dart`), generateFlutterView(table));
          fs.writeFileSync(path.join(protoDir, `${table.name}.proto`), generateProto(table));
          fs.writeFileSync(path.join(seedDir, `${table.name}_seed.dart`), generateSeedData(table));
          filesGenerated += 6;
        }
      } else if (language === 'typescript') {
        const modelDir = path.join(languageDir, 'models');
        const controllerDir = path.join(languageDir, 'controllers');
        const repositoryDir = path.join(languageDir, 'repositories');
        const protoDir = path.join(languageDir, 'protos');
        const seedDir = path.join(languageDir, 'seeds');
        
        [modelDir, controllerDir, repositoryDir, protoDir, seedDir].forEach(dir => {
          if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
          }
        });
        
        for (const table of tables) {
          fs.writeFileSync(path.join(modelDir, `${table.name}.model.ts`), generateTSModel(table));
          fs.writeFileSync(path.join(controllerDir, `${table.name}.controller.ts`), generateTSController(table));
          fs.writeFileSync(path.join(repositoryDir, `${table.name}.repository.ts`), generateTSRepository(table));
          fs.writeFileSync(path.join(protoDir, `${table.name}.proto`), generateProto(table));
          fs.writeFileSync(path.join(seedDir, `${table.name}.seed.ts`), generateSeedDataForLanguage(table, undefined, 'typescript'));
          filesGenerated += 5;
        }
      } else if (language === 'javascript') {
        const modelDir = path.join(languageDir, 'models');
        const controllerDir = path.join(languageDir, 'controllers');
        const repositoryDir = path.join(languageDir, 'repositories');
        
        [modelDir, controllerDir, repositoryDir].forEach(dir => {
          if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
          }
        });
        
        for (const table of tables) {
          fs.writeFileSync(path.join(modelDir, `${table.name}.model.js`), generateJSModel(table));
          fs.writeFileSync(path.join(controllerDir, `${table.name}.controller.js`), generateJSController(table));
          fs.writeFileSync(path.join(repositoryDir, `${table.name}.repository.js`), generateJSRepository(table));
          filesGenerated += 3;
        }
      } else if (language === 'kotlin') {
        const modelDir = path.join(languageDir, 'models');
        const controllerDir = path.join(languageDir, 'controllers');
        const repositoryDir = path.join(languageDir, 'repositories');
        
        [modelDir, controllerDir, repositoryDir].forEach(dir => {
          if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
          }
        });
        
        for (const table of tables) {
          fs.writeFileSync(path.join(modelDir, `${table.name}.kt`), generateKotlinModel(table));
          fs.writeFileSync(path.join(controllerDir, `${table.name}Controller.kt`), generateKotlinController(table));
          fs.writeFileSync(path.join(repositoryDir, `${table.name}Repository.kt`), generateKotlinRepository(table));
          filesGenerated += 3;
        }
      } else if (language === 'swift') {
        const modelDir = path.join(languageDir, 'models');
        const controllerDir = path.join(languageDir, 'controllers');
        const repositoryDir = path.join(languageDir, 'repositories');
        
        [modelDir, controllerDir, repositoryDir].forEach(dir => {
          if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
          }
        });
        
        for (const table of tables) {
          fs.writeFileSync(path.join(modelDir, `${table.name}.swift`), generateSwiftModel(table));
          fs.writeFileSync(path.join(controllerDir, `${table.name}Controller.swift`), generateSwiftController(table));
          fs.writeFileSync(path.join(repositoryDir, `${table.name}Repository.swift`), generateSwiftRepository(table));
          filesGenerated += 3;
        }
      } else if (language === 'java') {
        const modelDir = path.join(languageDir, 'models');
        const controllerDir = path.join(languageDir, 'controllers');
        const repositoryDir = path.join(languageDir, 'repositories');
        
        [modelDir, controllerDir, repositoryDir].forEach(dir => {
          if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
          }
        });
        
        for (const table of tables) {
          fs.writeFileSync(path.join(modelDir, `${table.name}.java`), generateJavaModel(table));
          fs.writeFileSync(path.join(controllerDir, `${table.name}Controller.java`), generateJavaController(table));
          fs.writeFileSync(path.join(repositoryDir, `${table.name}Repository.java`), generateJavaRepository(table));
          filesGenerated += 3;
        }
      } else if (language === 'csharp') {
        const modelDir = path.join(languageDir, 'models');
        const controllerDir = path.join(languageDir, 'controllers');
        const repositoryDir = path.join(languageDir, 'repositories');
        
        [modelDir, controllerDir, repositoryDir].forEach(dir => {
          if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
          }
        });
        
        for (const table of tables) {
          fs.writeFileSync(path.join(modelDir, `${table.name}.cs`), generateCSharpModel(table));
          fs.writeFileSync(path.join(controllerDir, `${table.name}Controller.cs`), generateCSharpController(table));
          fs.writeFileSync(path.join(repositoryDir, `${table.name}Repository.cs`), generateCSharpRepository(table));
          filesGenerated += 3;
        }
      } else if (language === 'rust') {
        const modelDir = path.join(languageDir, 'models');
        const controllerDir = path.join(languageDir, 'controllers');
        const repositoryDir = path.join(languageDir, 'repositories');
        
        [modelDir, controllerDir, repositoryDir].forEach(dir => {
          if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
          }
        });
        
        for (const table of tables) {
          fs.writeFileSync(path.join(modelDir, `${table.name}.rs`), generateRustModel(table));
          fs.writeFileSync(path.join(controllerDir, `${table.name}_controller.rs`), generateRustController(table));
          fs.writeFileSync(path.join(repositoryDir, `${table.name}_repository.rs`), generateRustRepository(table));
          filesGenerated += 3;
        }
      } else if (language === 'go') {
        const modelDir = path.join(languageDir, 'models');
        const controllerDir = path.join(languageDir, 'controllers');
        const repositoryDir = path.join(languageDir, 'repositories');
        
        [modelDir, controllerDir, repositoryDir].forEach(dir => {
          if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
          }
        });
        
        for (const table of tables) {
          fs.writeFileSync(path.join(modelDir, `${table.name}.go`), generateGoModel(table));
          fs.writeFileSync(path.join(controllerDir, `${table.name}_controller.go`), generateGoController(table));
          fs.writeFileSync(path.join(repositoryDir, `${table.name}_repository.go`), generateGoRepository(table));
          filesGenerated += 3;
        }
      } else if (language === 'php') {
        const modelDir = path.join(languageDir, 'models');
        const controllerDir = path.join(languageDir, 'controllers');
        const repositoryDir = path.join(languageDir, 'repositories');
        
        [modelDir, controllerDir, repositoryDir].forEach(dir => {
          if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
          }
        });
        
        for (const table of tables) {
          fs.writeFileSync(path.join(modelDir, `${table.name}.php`), generatePHMModel(table));
          fs.writeFileSync(path.join(controllerDir, `${table.name}Controller.php`), generatePHPController(table));
          fs.writeFileSync(path.join(repositoryDir, `${table.name}Repository.php`), generatePHPRepository(table));
          filesGenerated += 3;
        }
      } else if (language === 'ruby') {
        const modelDir = path.join(languageDir, 'models');
        const controllerDir = path.join(languageDir, 'controllers');
        const repositoryDir = path.join(languageDir, 'repositories');
        
        [modelDir, controllerDir, repositoryDir].forEach(dir => {
          if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
          }
        });
        
        for (const table of tables) {
          fs.writeFileSync(path.join(modelDir, `${table.name}.rb`), generateRubyModel(table));
          fs.writeFileSync(path.join(controllerDir, `${table.name}_controller.rb`), generateRubyController(table));
          fs.writeFileSync(path.join(repositoryDir, `${table.name}_repository.rb`), generateRubyRepository(table));
          filesGenerated += 3;
        }
      } else if (language === 'python') {
        const modelDir = path.join(languageDir, 'models');
        const controllerDir = path.join(languageDir, 'controllers');
        const repositoryDir = path.join(languageDir, 'repositories');
        
        [modelDir, controllerDir, repositoryDir].forEach(dir => {
          if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
          }
        });
        
        for (const table of tables) {
          fs.writeFileSync(path.join(modelDir, `${table.name}.py`), generatePythonModel(table));
          fs.writeFileSync(path.join(controllerDir, `${table.name}_controller.py`), generatePythonController(table));
          fs.writeFileSync(path.join(repositoryDir, `${table.name}_repository.py`), generatePythonRepository(table));
          filesGenerated += 3;
        }
      } else {
        // For unsupported languages, create a simple placeholder
        const placeholderDir = path.join(languageDir, 'generated');
        if (!fs.existsSync(placeholderDir)) {
          fs.mkdirSync(placeholderDir, { recursive: true });
        }
        
        for (const table of tables) {
          const content = `// Generated ${language} code for ${table.name} table\n// This is a placeholder - language not yet supported\n`;
          fs.writeFileSync(path.join(placeholderDir, `${table.name}.${language}`), content);
          filesGenerated += 1;
        }
      }

      if (this.options.json) {
        console.log(JSON.stringify({
          success: true,
          language,
          tables: tables.length,
          filesGenerated,
          languagesGenerated,
          outputDirectory: outputDir,
          logFiles: logger.getLogPaths()
        }));
        return;
      }

      displayGenerationComplete(outputDir, languagesGenerated, filesGenerated);

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      
      if (this.options.json) {
        console.log(JSON.stringify({ 
          error: errorMessage, 
          success: false,
          logFiles: logger.getLogPaths()
        }));
        return;
      }

      displayError(errorMessage, error);
      process.exit(1);
    }
  }
}

// Run the CLI
const cli = new ModesyCLI();
cli.run().catch(console.error);
