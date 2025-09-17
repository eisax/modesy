# Modesy Setup Guide

**Written by Kudah Ndhlovu**

This guide will help you set up and run the Modesy code generator on your system.

## Prerequisites

- **Node.js**: Version 14.0.0 or higher
- **npm**: Comes with Node.js
- **TypeScript**: Will be installed as a dependency

## Installation

### 1. Install Dependencies

```bash
# Install all required dependencies
npm install
```

### 2. Verify Installation

```bash
# Check if everything is installed correctly
npm run help
```

## Usage

### Basic Usage

```bash
# Generate code for a specific language
npm start example-schema.sql dart

# Generate code for all languages
npm start example-schema.sql all

# Run in development mode (same as npm start)
npm run dev example-schema.sql typescript
```

### Advanced Usage

```bash
# Enable advanced mode with interactive configuration
npm start example-schema.sql --advanced

# Or use the shorthand
npm start example-schema.sql -a
```

### Available Commands

| Command | Description |
|---------|-------------|
| `npm start <sql-file> [language]` | Generate code for specified language |
| `npm start <sql-file> --advanced` | Interactive mode with full configuration |
| `npm run dev <sql-file> [language]` | Same as start (development mode) |
| `npm run build` | Compile TypeScript to JavaScript |
| `npm run help` | Show help information |

### Supported Languages

| ID | Language | Framework |
|----|----------|-----------|
| 1 | Dart | Flutter |
| 2 | TypeScript | Node.js/Express |
| 3 | JavaScript | Node.js/Express |
| 4 | Kotlin | Spring Boot |
| 5 | Swift | Vapor |
| 6 | Java | Spring Boot |
| 7 | C# | ASP.NET Core |
| 8 | Rust | Actix-web |
| 9 | Go | Gin |
| 10 | PHP | Laravel |
| 11 | Ruby | Rails |
| 12 | Python | FastAPI |
| 13 | All | Multiple |

## Examples

### Generate Flutter/Dart Code

```bash
npm start example-schema.sql dart
```

This will create:
- `output/v1/dart/models/` - Data models
- `output/v1/dart/controllers/` - Business logic
- `output/v1/dart/repositories/` - Data access
- `output/v1/dart/views/` - Flutter UI widgets
- `output/v1/dart/protos/` - Protocol buffers

### Generate TypeScript Code

```bash
npm start example-schema.sql typescript
```

This will create:
- `output/v1/typescript/models/` - TypeScript interfaces
- `output/v1/typescript/controllers/` - Express.js controllers
- `output/v1/typescript/repositories/` - Data access layer

### Advanced Mode

```bash
npm start example-schema.sql --advanced
```

This will prompt you for:
- Language selection
- Feature configuration (validation, permissions, UI hints, etc.)
- Metadata file selection
- Custom locales and roles

## Output Structure

```
output/
└── v1/                    # Version number (auto-incremented)
    ├── dart/              # Dart/Flutter code
    │   ├── models/
    │   ├── controllers/
    │   ├── repositories/
    │   ├── views/
    │   └── protos/
    ├── typescript/        # TypeScript code
    │   ├── models/
    │   ├── controllers/
    │   └── repositories/
    ├── javascript/        # JavaScript code
    │   ├── models/
    │   ├── controllers/
    │   └── repositories/
    └── [other languages]/
```

## Troubleshooting

### Common Issues

1. **"ts-node: command not found"**
   ```bash
   # Make sure you've installed dependencies
   npm install
   
   # Or use npx
   npx ts-node src/index.ts example-schema.sql dart
   ```

2. **"Cannot find module" errors**
   ```bash
   # Clear node_modules and reinstall
   rm -rf node_modules package-lock.json
   npm install
   ```

3. **TypeScript compilation errors**
   ```bash
   # Check TypeScript configuration
   npx tsc --noEmit
   ```

### Getting Help

- Check the main README.md for detailed documentation
- Review the example-schema.sql for supported SQL syntax
- Use `npm run help` for command-line help

## Development

### Building the Project

```bash
# Compile TypeScript to JavaScript
npm run build

# The compiled files will be in the dist/ directory
```

### Running Tests

```bash
# Run the test suite (when implemented)
npm test
```

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

**Modesy - Empowering developers with intelligent code generation across multiple programming languages.**
