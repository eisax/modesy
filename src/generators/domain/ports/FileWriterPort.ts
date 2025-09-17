/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * Port interface for file writing operations
 */

import { GeneratedFile } from "../entities/GeneratedFile";

export interface FileWriterPort {
  writeFiles(files: GeneratedFile[], outputPath: string): Promise<void>;
  writeFile(file: GeneratedFile, outputPath: string): Promise<void>;
  createDirectory(path: string): Promise<void>;
  fileExists(path: string): Promise<boolean>;
}
