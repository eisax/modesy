/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file contains utility functions for string manipulation
 * used across all code generators for consistent naming conventions.
 */

export function toPascal(s: string): string {
    return s
      .split("_")
      .map(p => p.charAt(0).toUpperCase() + p.slice(1))
      .join("");
  }

export function toCamel(s: string): string {
    const pascal = toPascal(s);
    return pascal.charAt(0).toLowerCase() + pascal.slice(1);
  }
  