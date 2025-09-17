/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file serves as the main entry point for the Modesy code generation platform.
 * It uses Hexagonal Architecture and Clean Architecture principles.
 */

import fs from "fs";
import path from "path";
import { parseCreateTables } from "./parser";
import { GeneratorFactory } from "./generators";
import { GenerationOptions } from "./generators/domain/value-objects/GenerationOptions";
import { logger } from "./logger";
import { promptForLanguage, promptForFeatures, promptForMetadataFile, displayFeatureSummary, displayWelcomeMessage, displayGenerationProgress, displayGenerationComplete, displayError } from "./consoleInterface";

async function main() {
  try {
    displayWelcomeMessage();
    
    const args = process.argv.slice(2);
    if (args.length < 1) {
      throw new Error("Usage: ts-node src/index.ts schema.sql [language] [--advanced]");
    }

    const sqlFile = args[0];
    const language = args[1] || "dart";
    const isAdvanced = args.includes("--advanced");

    if (!sqlFile) {
      throw new Error("SQL file path is required");
    }

    logger.info(`Processing SQL file: ${sqlFile}`);

    // Check if SQL file exists
    if (!fs.existsSync(sqlFile)) {
      throw new Error(`SQL file not found: ${sqlFile}`);
    }

    // Read and parse SQL file
    const sqlContent = fs.readFileSync(sqlFile, "utf8");
    const tables = parseCreateTables(sqlContent);
    
    if (tables.length === 0) {
      throw new Error("No tables found in SQL file");
    }

    logger.info(`Found ${tables.length} tables in schema`);

    // Get generation options
    let options: GenerationOptions;
    let selectedLanguage: string;

    if (isAdvanced) {
      logger.info("Starting language selection process");
      selectedLanguage = await promptForLanguage();
      const features = await promptForFeatures();
      const metadataFile = await promptForMetadataFile();
      
      // Create options from selected features
      options = new GenerationOptions(
        true, // includeModels
        true, // includeControllers
        true, // includeRepositories
        features.includeUIHints, // includeViews
        true, // includeProtos
        features.includeSeedData, // includeSeedData
        features.includeValidation, // enableValidation
        features.includePermissions, // enablePermissions
        features.includeUIHints, // enableUIHints
        features.includeLocalization, // enableLocalization
        features.includeRelations // enableRelations
      );

      displayFeatureSummary(features);
    } else {
      selectedLanguage = language;
      options = GenerationOptions.default();
    }

    logger.success(`Selected language: ${selectedLanguage.toUpperCase()}`);

    // Create output directory
    const outputDir = path.join(process.cwd(), "output", `v${Date.now()}`);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    logger.success(`Output directory created: ${outputDir}`);

    // Get code generation service
    const generatorFactory = GeneratorFactory.getInstance();
    const codeGenerationService = generatorFactory.getCodeGenerationService();

    // Generate code
    logger.info(`Generating ${selectedLanguage} code`);
    
    const generatedFiles = await codeGenerationService.generateCode(
      tables,
      selectedLanguage,
      options,
      outputDir
    );

    logger.success(`Generated ${selectedLanguage} code for ${tables.length} tables`);

    // Display completion message
    displayGenerationComplete(outputDir, 1, generatedFiles.length);

  } catch (error) {
    displayError(error as string);
    process.exit(1);
  }
}

// Run the application
if (require.main === module) {
  main();
}
