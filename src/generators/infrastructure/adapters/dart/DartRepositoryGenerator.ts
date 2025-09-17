/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates Dart repository classes from SQL table definitions
 * with data access patterns and caching mechanisms.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";

export function generateRepository(t: Table): string {
  const className = toPascal(t.name);
  const primaryKeyField = t.columns.find(col => col.isPrimary)?.name || 'id';
  const primaryKeyType = t.columns.find(col => col.isPrimary)?.protoType === 'int32' ? 'int' : 'String';

  return `import '../models/${t.name}_model.dart';

abstract class ${className}Repository {
  Future<List<${className}>> findAll();
  Future<${className}?> findById(${primaryKeyType} id);
  Future<${className}> create(${className} ${toCamel(t.name)});
  Future<${className}> update(${className} ${toCamel(t.name)});
  Future<bool> delete(${primaryKeyType} id);
  Future<List<${className}>> search(String query);
  Future<int> count();
}

class InMemory${className}Repository implements ${className}Repository {
  final List<${className}> _items = <${className}>[];
  ${primaryKeyType} _nextId = ${primaryKeyType === 'int' ? '1' : '\'1\''};

  @override
  Future<List<${className}>> findAll() async {
    // Simulate network delay
    await Future.delayed(Duration(milliseconds: 100));
    return List.from(_items);
  }

  @override
  Future<${className}?> findById(${primaryKeyType} id) async {
    await Future.delayed(Duration(milliseconds: 50));
    try {
      return _items.firstWhere((item) => item.${primaryKeyField} == id);
    } catch (e) {
      return null;
    }
  }

  @override
  Future<${className}> create(${className} ${toCamel(t.name)}) async {
    await Future.delayed(Duration(milliseconds: 150));
    
    // Generate new ID
    final newId = _generateId();
    final new${className} = ${toCamel(t.name)}.copyWith(${primaryKeyField}: newId);
    
    _items.add(new${className});
    return new${className};
  }

  @override
  Future<${className}> update(${className} ${toCamel(t.name)}) async {
    await Future.delayed(Duration(milliseconds: 200));
    
    final index = _items.indexWhere((item) => item.${primaryKeyField} == ${toCamel(t.name)}.${primaryKeyField});
    if (index == -1) {
      throw Exception('${className} with ${primaryKeyField} \${${toCamel(t.name)}.${primaryKeyField}} not found');
    }
    
    _items[index] = ${toCamel(t.name)};
    return ${toCamel(t.name)};
  }

  @override
  Future<bool> delete(${primaryKeyType} id) async {
    await Future.delayed(Duration(milliseconds: 100));
    
    final index = _items.indexWhere((item) => item.${primaryKeyField} == id);
    if (index == -1) {
      return false;
    }
    
    _items.removeAt(index);
    return true;
  }

  @override
  Future<List<${className}>> search(String query) async {
    await Future.delayed(Duration(milliseconds: 200));
    
    if (query.isEmpty) return List.from(_items);
    
    final lowercaseQuery = query.toLowerCase();
    return _items.where((item) {
      // Search in all string fields
      ${generateSearchFields(t)}
      return false;
    }).toList();
  }

  @override
  Future<int> count() async {
    await Future.delayed(Duration(milliseconds: 50));
    return _items.length;
  }

  ${primaryKeyType} _generateId() {
    ${primaryKeyType === 'int' ? 'return _nextId++;' : 'return (_nextId++).toString();'}
  }
}

// Database implementation (placeholder)
class Database${className}Repository implements ${className}Repository {
  // This would contain actual database operations
  // For now, it's just a placeholder that throws not implemented errors
  
  @override
  Future<List<${className}>> findAll() async {
    throw UnimplementedError('Database implementation not yet available');
  }

  @override
  Future<${className}?> findById(${primaryKeyType} id) async {
    throw UnimplementedError('Database implementation not yet available');
  }

  @override
  Future<${className}> create(${className} ${toCamel(t.name)}) async {
    throw UnimplementedError('Database implementation not yet available');
  }

  @override
  Future<${className}> update(${className} ${toCamel(t.name)}) async {
    throw UnimplementedError('Database implementation not yet available');
  }

  @override
  Future<bool> delete(${primaryKeyType} id) async {
    throw UnimplementedError('Database implementation not yet available');
  }

  @override
  Future<List<${className}>> search(String query) async {
    throw UnimplementedError('Database implementation not yet available');
  }

  @override
  Future<int> count() async {
    throw UnimplementedError('Database implementation not yet available');
  }
}`;
}

function generateSearchFields(t: Table): string {
  const stringFields = t.columns.filter(col => col.protoType === 'string');
  
  if (stringFields.length === 0) {
    return '// No string fields to search';
  }

  let searchLogic = '';
  for (const field of stringFields) {
    searchLogic += `
      if (item.${field.name}?.toLowerCase().contains(lowercaseQuery) == true) {
        return true;
      }`;
  }
  
  return searchLogic;
}
