/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * Logs command to manage and view log files
 */

import { Command, Flags } from '@oclif/core';
import { logger } from '../logger';
import * as fs from 'fs';

export default class Logs extends Command {
  static description = 'Manage and view log files';

  static examples = [
    '$ modesy logs show',
    '$ modesy logs clear',
    '$ modesy logs tail --lines 50',
    '$ modesy logs errors',
  ];

  static flags = {
    version: Flags.version({ char: 'v' }),
    help: Flags.help({ char: 'h' }),
    lines: Flags.integer({
      char: 'n',
      description: 'Number of lines to show (for tail command)',
      default: 20,
    }),
    follow: Flags.boolean({
      char: 'f',
      description: 'Follow log file in real-time',
      default: false,
    }),
    json: Flags.boolean({
      char: 'j',
      description: 'Output results in JSON format',
      default: false,
    }),
  };

  static args = [
    {
      name: 'action',
      description: 'Action to perform (show, clear, tail, errors, info)',
      required: true,
      options: ['show', 'clear', 'tail', 'errors', 'info'],
    },
  ];

  async run(): Promise<void> {
    const { args, flags } = await this.parse(Logs);

    const logPaths = logger.getLogPaths();

    try {
      switch (args.action) {
        case 'show':
          await this.showLogs(logPaths, flags);
          break;
        case 'clear':
          await this.clearLogs(logPaths, flags);
          break;
        case 'tail':
          await this.tailLogs(logPaths, flags);
          break;
        case 'errors':
          await this.showErrors(logPaths, flags);
          break;
        case 'info':
          await this.showLogInfo(logPaths, flags);
          break;
        default:
          this.error(`Unknown action: ${args.action}`);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      this.error(`Failed to ${args.action} logs: ${errorMessage}`);
    }
  }

  private async showLogs(logPaths: any, flags: any): Promise<void> {
    if (!fs.existsSync(logPaths.allLogs)) {
      if (flags.json) {
        this.log(JSON.stringify({ error: 'No log file found', success: false }));
        return;
      }
      logger.warn('No log file found');
      return;
    }

    const content = fs.readFileSync(logPaths.allLogs, 'utf8');
    
    if (flags.json) {
      const lines = content.split('\n').filter(line => line.trim());
      this.log(JSON.stringify({ logs: lines, success: true }));
      return;
    }

    logger.info('\n' + '='.repeat(60));
    logger.info('All Logs');
    logger.info('='.repeat(60));
    logger.info(content);
  }

  private async clearLogs(logPaths: any, flags: any): Promise<void> {
    let clearedFiles = [];

    if (fs.existsSync(logPaths.allLogs)) {
      fs.writeFileSync(logPaths.allLogs, '');
      clearedFiles.push('modesy.log');
    }

    if (fs.existsSync(logPaths.errorLogs)) {
      fs.writeFileSync(logPaths.errorLogs, '');
      clearedFiles.push('modesy-error.log');
    }

    if (flags.json) {
      this.log(JSON.stringify({ 
        clearedFiles, 
        success: true,
        message: `Cleared ${clearedFiles.length} log files`
      }));
      return;
    }

    if (clearedFiles.length > 0) {
      logger.success(`Cleared ${clearedFiles.length} log files: ${clearedFiles.join(', ')}`);
    } else {
      logger.warn('No log files found to clear');
    }
  }

  private async tailLogs(logPaths: any, flags: any): Promise<void> {
    if (!fs.existsSync(logPaths.allLogs)) {
      if (flags.json) {
        this.log(JSON.stringify({ error: 'No log file found', success: false }));
        return;
      }
      logger.warn('No log file found');
      return;
    }

    const content = fs.readFileSync(logPaths.allLogs, 'utf8');
    const lines = content.split('\n').filter(line => line.trim());
    const tailLines = lines.slice(-flags.lines);

    if (flags.json) {
      this.log(JSON.stringify({ 
        logs: tailLines, 
        lines: tailLines.length,
        success: true 
      }));
      return;
    }

    logger.info('\n' + '='.repeat(60));
    logger.info(`Last ${flags.lines} Log Entries`);
    logger.info('='.repeat(60));
    tailLines.forEach(line => logger.info(line));
  }

  private async showErrors(logPaths: any, flags: any): Promise<void> {
    if (!fs.existsSync(logPaths.errorLogs)) {
      if (flags.json) {
        this.log(JSON.stringify({ error: 'No error log file found', success: false }));
        return;
      }
      logger.warn('No error log file found');
      return;
    }

    const content = fs.readFileSync(logPaths.errorLogs, 'utf8');
    
    if (flags.json) {
      const lines = content.split('\n').filter(line => line.trim());
      this.log(JSON.stringify({ errorLogs: lines, success: true }));
      return;
    }

    logger.info('\n' + '='.repeat(60));
    logger.info('Error Logs');
    logger.info('='.repeat(60));
    logger.info(content);
  }

  private async showLogInfo(logPaths: any, flags: any): Promise<void> {
    const info = {
      logsDirectory: logPaths.logsDirectory,
      allLogs: logPaths.allLogs,
      errorLogs: logPaths.errorLogs,
      allLogsExists: fs.existsSync(logPaths.allLogs),
      errorLogsExists: fs.existsSync(logPaths.errorLogs),
    };

    if (fs.existsSync(logPaths.allLogs)) {
      const stats = fs.statSync(logPaths.allLogs);
      info['allLogsSize'] = stats.size;
      info['allLogsModified'] = stats.mtime;
    }

    if (fs.existsSync(logPaths.errorLogs)) {
      const stats = fs.statSync(logPaths.errorLogs);
      info['errorLogsSize'] = stats.size;
      info['errorLogsModified'] = stats.mtime;
    }

    if (flags.json) {
      this.log(JSON.stringify(info, null, 2));
      return;
    }

    logger.info('\n' + '='.repeat(60));
    logger.info('Log Files Information');
    logger.info('='.repeat(60));
    logger.info(`Logs Directory: ${info.logsDirectory}`);
    logger.info(`All Logs: ${info.allLogs} ${info.allLogsExists ? '(exists)' : '(not found)'}`);
    logger.info(`Error Logs: ${info.errorLogs} ${info.errorLogsExists ? '(exists)' : '(not found)'}`);
    
    if (info.allLogsExists) {
      logger.info(`All Logs Size: ${info.allLogsSize} bytes`);
      logger.info(`All Logs Modified: ${info.allLogsModified}`);
    }
    
    if (info.errorLogsExists) {
      logger.info(`Error Logs Size: ${info.errorLogsSize} bytes`);
      logger.info(`Error Logs Modified: ${info.errorLogsModified}`);
    }
  }
}
