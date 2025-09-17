/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * Infrastructure adapter for file writing operations
 */

import * as fs from 'fs';
import * as path from 'path';
import { FileWriterPort } from '../../domain/ports/FileWriterPort';
import { GeneratedFile, FileType } from '../../domain/entities/GeneratedFile';

export class FileWriterAdapter implements FileWriterPort {
  async writeFiles(files: GeneratedFile[], outputPath: string): Promise<void> {
    for (const file of files) {
      await this.writeFile(file, outputPath);
    }
  }

  async writeFile(file: GeneratedFile, outputPath: string): Promise<void> {
    const filePath = this.getFilePath(file, outputPath);
    await this.createDirectory(path.dirname(filePath));
    
    return new Promise((resolve, reject) => {
      fs.writeFile(filePath, file.content, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }

  async createDirectory(dirPath: string): Promise<void> {
    if (await this.directoryExists(dirPath)) {
      return;
    }

    return new Promise((resolve, reject) => {
      fs.mkdir(dirPath, { recursive: true }, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }

  async fileExists(filePath: string): Promise<boolean> {
    return new Promise((resolve) => {
      fs.access(filePath, fs.constants.F_OK, (err) => {
        resolve(!err);
      });
    });
  }

  private async directoryExists(dirPath: string): Promise<boolean> {
    return new Promise((resolve) => {
      fs.access(dirPath, fs.constants.F_OK, (err) => {
        resolve(!err);
      });
    });
  }

  private getFilePath(file: GeneratedFile, outputPath: string): string {
    const languageDir = file.language.toLowerCase();
    const typeDir = this.getTypeDirectory(file.fileType);
    
    return path.join(outputPath, languageDir, typeDir, file.fileName);
  }

  private getTypeDirectory(fileType: FileType): string {
    switch (fileType) {
      case FileType.MODEL:
        return 'models';
      case FileType.CONTROLLER:
        return 'controllers';
      case FileType.REPOSITORY:
        return 'repositories';
      case FileType.VIEW:
        return 'views';
      case FileType.PROTO:
        return 'protos';
      case FileType.SEED_DATA:
        return 'seed_data';
      default:
        return 'generated';
    }
  }
}
