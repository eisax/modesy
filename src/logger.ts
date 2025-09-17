/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file provides a comprehensive logging system using Winston
 * with different log levels, colored output, and production-ready logging capabilities.
 */

import * as winston from 'winston';
import * as path from 'path';
import * as fs from 'fs';

// Ensure logs directory exists
const logsDir = path.join(process.cwd(), 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Custom log levels for Modesy
const customLevels = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3,
  verbose: 4,
  success: 5
};

// Custom colors for log levels
const customColors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  debug: 'blue',
  verbose: 'cyan',
  success: 'green'
};

winston.addColors(customColors);

// Create Winston logger instance using v2.4.6 API
const logger = new winston.Logger({
  levels: customLevels,
  level: 'info',
  transports: [
    // Console transport with colors
    new winston.transports.Console({
      name: 'console',
      timestamp: true,
      colorize: true,
      level: 'info'
    }),
    // File transport for all logs
    new winston.transports.File({
      name: 'all-logs',
      filename: path.join(logsDir, 'modesy.log'),
      timestamp: true,
      level: 'info',
      maxsize: 5242880, // 5MB
      maxFiles: 5
    }),
    // Separate file for errors
    new winston.transports.File({
      name: 'error-logs',
      filename: path.join(logsDir, 'modesy-error.log'),
      timestamp: true,
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5
    })
  ]
});

// Add custom methods for Modesy-specific logging
export const loggerWithExtras = {
  ...logger,
  
  success: (message: string, meta?: any) => {
    logger.log('success', message, meta);
  },

  progress: (message: string, current: number, total: number) => {
    const percentage = Math.round((current / total) * 100);
    const barLength = 20;
    const filledLength = Math.round((current / total) * barLength);
    const bar = '█'.repeat(filledLength) + '░'.repeat(barLength - filledLength);
    
    process.stdout.write(`\r${message} [${bar}] ${percentage}% (${current}/${total})`);
    
    if (current === total) {
      process.stdout.write('\n');
    }
  },

  setLevel: (level: string) => {
    logger.level = level;
  },

  getLogPaths: () => {
    return {
      allLogs: path.join(logsDir, 'modesy.log'),
      errorLogs: path.join(logsDir, 'modesy-error.log'),
      logsDirectory: logsDir
    };
  }
};

// Export the enhanced logger
export { loggerWithExtras as logger };
