/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file contains the SQL parsing logic that extracts table definitions
 * and column information from CREATE TABLE statements.
 */

export interface Column {
    name: string;
    sqlType: string;
    protoType: string;
    isPrimary?: boolean;
  }
  
  export interface Table {
    name: string;
    columns: Column[];
  }
  
  const typeMapping: Record<string, string> = {
    int: "int32",
    integer: "int32",
    bigint: "int64",
    varchar: "string",
    char: "string",
    text: "string",
    bool: "bool",
    boolean: "bool",
    float: "double",
    double: "double",
    decimal: "double",
    date: "string",
    datetime: "string",
    timestamp: "string"
  };
  
  export function parseCreateTables(sql: string): Table[] {
    const tables: Table[] = [];
    // Regex to handle both simple and complex table definitions
    const reTable = /CREATE\s+TABLE\s+[`"]?(\w+)[`"]?\s*\(([\s\S]*?)\)(?:\s*ENGINE[^;]*)?;/gi;
  
    let match: RegExpExecArray | null;
    while ((match = reTable.exec(sql)) !== null) {
      const [, tableName, body] = match;
      if (!tableName || !body) continue;
      const cols: Column[] = [];
      const lines = body.split(",");
  
      for (const raw of lines) {
        const line = raw.trim();
        if (!line) continue;
  
        // Skip non-column lines (like PRIMARY KEY, UNIQUE KEY, etc.)
        if (line.startsWith('PRIMARY KEY') || 
            line.startsWith('UNIQUE KEY') || 
            line.startsWith('KEY ') || 
            line.startsWith('INDEX ') ||
            line.startsWith('FULLTEXT') ||
            line.startsWith('CONSTRAINT') ||
            line.startsWith('FOREIGN KEY')) {
          continue;
        }
  
        // Column definition
        const colMatch = line.match(/^[`"]?(\w+)[`"]?\s+([A-Za-z0-9()_]+)/i);
        if (colMatch && colMatch[1] && colMatch[2]) {
          const [, name, typeToken] = colMatch;
          const baseType = typeToken.replace(/\(.*\)/, "").toLowerCase();
          const protoType = typeMapping[baseType] || "string";
          const isPrimary = /PRIMARY KEY/i.test(line);
          cols.push({ name, sqlType: typeToken, protoType, isPrimary });
        }
      }
  
      if (cols.length > 0) {
        tables.push({ name: tableName, columns: cols });
      }
    }
  
    return tables;
  }
  