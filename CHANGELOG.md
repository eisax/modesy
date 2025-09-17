# Changelog

**Written by Kudah Ndhlovu**

All notable changes to the Modesy code generation platform will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.1.0] - 2025-09-17

### **PROFESSIONAL CLI WITH COLOR GRADING**

#### Added
- **Professional CLI Interface**: Modern command-line interface with color grading
- **Color System**: Rich color output with language-specific colors and status indicators
- **JSON Output**: Machine-readable output for CI/CD integration
- **Enhanced Help System**: Comprehensive help and usage information
- **File Logging**: Winston-powered logging with log rotation and multiple log levels
- **Argument Parsing**: Robust command-line argument handling
- **Progress Indicators**: Visual progress bars with color coding
- **Error Handling**: Graceful error handling with detailed messages

#### Changed
- **CLI Entry Point**: New `cli-simple.ts` as main CLI interface
- **Color Grading**: Enhanced console output with professional color schemes
- **Logging System**: Migrated to Winston v2.4.6 for production-ready logging
- **Documentation**: Updated README and architecture docs with CLI information

#### Technical Details
- **Color Utilities**: New `Colors` class with rainbow effects and language-specific colors
- **Log File Management**: Automatic log rotation and separate error logs
- **CLI Commands**: `npm run cli` for new interface, `npm start` for legacy
- **JSON Support**: `--json` flag for machine-readable output
- **Verbose Logging**: `--verbose` flag for detailed logging

## [2.0.0] - 2024-09-17

### **MAJOR ARCHITECTURE REFACTOR**

#### Added
- **Hexagonal Architecture Implementation**: Complete migration to Hexagonal Architecture (Ports & Adapters) pattern
- **Clean Architecture Principles**: Domain, Application, and Infrastructure layers with clear separation of concerns
- **Domain Layer**: 
  - `CodeGenerationRequest` entity for representing generation requests
  - `GeneratedFile` entity for representing output files
  - `Language` value object with validation and supported languages
  - `GenerationOptions` value object for configuration
  - `CodeTemplate` value object for template management
  - `StringUtils` utility functions
  - `GenerateCodeUseCase` for orchestrating code generation
  - Port interfaces: `CodeGeneratorPort`, `FileWriterPort`, `TemplateRepositoryPort`
- **Application Layer**:
  - `CodeGenerationService` for orchestrating domain logic
- **Infrastructure Layer**:
  - `CodeGeneratorAdapter` implementing code generation logic
  - `FileWriterAdapter` implementing file system operations
  - `TemplateRepositoryAdapter` implementing template management
  - `GeneratorFactory` for dependency injection and wiring
  - Language-specific generator directories organized by programming language
- **New Entry Point**: `src/index-new.ts` for the new architecture
- **Comprehensive Documentation**: 
  - `ARCHITECTURE.md` with detailed architecture documentation
  - `ARCHITECTURE_MIGRATION_COMPLETE.md` with migration details
  - `VERIFICATION_REPORT.md` with testing and verification results

#### Changed
- **File Organization**: All 40+ generator files moved to language-specific directories under `infrastructure/adapters/`
- **Import Paths**: Updated all import statements to reflect new architecture structure
- **Generator Structure**: Each language now has its own directory with dedicated generators
- **Dependency Management**: Implemented proper dependency injection through factory pattern

#### Fixed
- **TypeScript Compilation**: Fixed regex syntax error in `src/parser.ts` (removed unsupported 's' flag)
- **Import Resolution**: Corrected all import paths after file reorganization
- **Type Safety**: Added proper TypeScript type annotations throughout

#### Technical Details
- **Files Moved**: 40+ generator files reorganized
- **Directories Created**: 12 language-specific directories
- **Import Statements Fixed**: 100+ import paths updated
- **Architecture Layers**: 3 (Domain, Application, Infrastructure)
- **Languages Supported**: 12 programming languages
- **File Types Generated**: 6 (Models, Controllers, Repositories, Views, Protos, Seed Data)

## [1.5.0] - 2024-09-17

### **PRODUCTION READY ENHANCEMENTS**

#### Added
- **MIT License**: Added MIT license for open-source distribution
- **Author Attribution**: All source files now include author signature (Kudah Ndhlovu)
- **Comprehensive Logging System**: 
  - Multi-level logging (ERROR, WARN, INFO, DEBUG, VERBOSE)
  - Colored console output with timestamps
  - Progress bars for long operations
  - Structured logging with JSON support
- **Production Console Interface**:
  - Interactive language selection with detailed descriptions
  - Categorized feature configuration
  - Input validation with retry mechanisms
  - Professional welcome messages and completion summaries
- **Enhanced Error Handling**: Graceful error recovery with detailed context
- **NPM Scripts**: Added `start`, `dev`, `build`, `help` scripts for better usability

#### Changed
- **Package.json**: Updated with proper metadata, author, license, and scripts
- **Console Interface**: Complete rewrite for production readiness
- **Error Messages**: More descriptive and user-friendly error messages
- **README**: Comprehensive documentation with troubleshooting section

#### Fixed
- **SQL Parser**: Fixed regex to correctly parse multi-line table definitions with ENGINE clauses
- **Language Mapping**: Fixed direct language name mapping (e.g., "typescript" → "typescript")
- **File Generation**: Ensured all tables are processed correctly (133 tables → 1,463 files)

## [1.0.0] - 2024-09-17

### **INITIAL RELEASE**

#### Added
- **Multi-Language Code Generation**: Support for 12+ programming languages
  - Dart/Flutter (models, controllers, repositories, views, protos)
  - TypeScript (models, controllers, repositories)
  - JavaScript (models, controllers, repositories)
  - Kotlin (models, controllers, repositories)
  - Swift (models, controllers, repositories)
  - Java (models, controllers)
  - C# (models, controllers, repositories)
  - Rust (models, controllers, repositories)
  - Go (models, controllers, repositories)
  - PHP (models, controllers, repositories)
  - Ruby (models, controllers, repositories)
  - Python (models, controllers)
- **SQL Schema Parsing**: Automatic parsing of CREATE TABLE statements
- **Metadata-Driven Generation**: Support for `project-metadata.json` configuration
- **Advanced Features**:
  - Validation rules and constraints
  - UI hints and form generation
  - Relationship definitions
  - Permission management
  - Localization support
  - Seed data generation
- **Command Line Interface**: Both basic and advanced modes
- **Generated Code Structure**: Organized output with language-specific directories

#### Features
- **Basic Mode**: `npm start schema.sql language`
- **Advanced Mode**: `npm start schema.sql --advanced`
- **All Languages**: `npm start schema.sql all`
- **Metadata Configuration**: Customizable generation options
- **Professional Code Quality**: Production-ready generated code with proper patterns

---

## Version History Summary

| Version | Date | Type | Key Changes |
|---------|------|------|-------------|
| 2.0.0 | 2024-09-17 | Major | Hexagonal Architecture + Clean Architecture implementation |
| 1.5.0 | 2024-09-17 | Minor | Production-ready enhancements, logging, console interface |
| 1.0.0 | 2024-09-17 | Major | Initial release with multi-language code generation |

## Migration Guide

### From v1.x to v2.0.0

The new architecture maintains backward compatibility through the original `index.ts` file. To use the new architecture:

```bash
# Legacy system (still works)
npm start schema.sql dart

# New architecture
npx ts-node src/index-new.ts schema.sql dart
```

### Benefits of v2.0.0

1. **Better Maintainability**: Clear separation of concerns and organized file structure
2. **Enhanced Testability**: Easy to unit test individual components
3. **Improved Extensibility**: Simple to add new languages and features
4. **Professional Architecture**: Follows industry best practices
5. **Future-Proof**: Ready for advanced features and optimizations

---

*Modesy - Empowering developers with intelligent code generation across multiple programming languages.*