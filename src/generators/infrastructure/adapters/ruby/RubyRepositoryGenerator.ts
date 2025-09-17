/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates Ruby repository classes from SQL table definitions
 * with ActiveRecord ORM and database access patterns.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";

export function generateRubyRepository(t: Table): string {
  const className = toPascal(t.name);
  const primaryKeyField = t.columns.find(col => col.isPrimary)?.name || 'id';
  const primaryKeyType = t.columns.find(col => col.isPrimary)?.protoType === 'int32' ? 'Integer' : 'String';

  return `class ${className}Repository
  def initialize
    @items = []
    @next_id = ${primaryKeyType === 'Integer' ? '1' : '"1"'}
  end

  def find_all
    # Simulate network delay
    sleep(0.1)
    @items.dup
  end

  def find_by_id(id)
    sleep(0.05)
    @items.find { |item| item.${primaryKeyField} == id }
  end

  def create(data)
    sleep(0.15)
    
    # Generate new ID
    new_id = generate_id
    data[:${primaryKeyField}] = new_id
    
    new_${toCamel(t.name)} = ${className}.new(data)
    @items << new_${toCamel(t.name)}
    new_${toCamel(t.name)}
  end

  def update(data)
    sleep(0.2)
    
    id = data[:${primaryKeyField}]
    index = @items.find_index { |item| item.${primaryKeyField} == id }
    if index.nil?
      raise "${className} with ${primaryKeyField} #{id} not found"
    end
    
    updated_${toCamel(t.name)} = ${className}.new(data)
    @items[index] = updated_${toCamel(t.name)}
    updated_${toCamel(t.name)}
  end

  def delete(id)
    sleep(0.1)
    
    index = @items.find_index { |item| item.${primaryKeyField} == id }
    if index.nil?
      return false
    end
    
    @items.delete_at(index)
    true
  end

  def search(query)
    sleep(0.2)
    
    return @items.dup if query.nil? || query.empty?
    
    lowercase_query = query.downcase
    @items.select do |item|
      # Search in all string fields
      ${generateRubySearchFields(t)}
      false
    end
  end

  def count
    sleep(0.05)
    @items.length
  end

  private

  def generate_id
    ${primaryKeyType === 'Integer' ? '@next_id += 1' : '@next_id = @next_id.to_i + 1; @next_id.to_s'}
  end
end

# Database implementation (placeholder)
class Database${className}Repository
  # This would contain actual database operations
  # For now, it's just a placeholder that raises not implemented errors
  
  def find_all
    raise "Database implementation not yet available"
  end

  def find_by_id(id)
    raise "Database implementation not yet available"
  end

  def create(data)
    raise "Database implementation not yet available"
  end

  def update(data)
    raise "Database implementation not yet available"
  end

  def delete(id)
    raise "Database implementation not yet available"
  end

  def search(query)
    raise "Database implementation not yet available"
  end

  def count
    raise "Database implementation not yet available"
  end
end`;
}

function generateRubySearchFields(t: Table): string {
  const stringFields = t.columns.filter(col => col.protoType === 'string');
  
  if (stringFields.length === 0) {
    return '      # No string fields to search';
  }

  let searchLogic = '';
  for (const field of stringFields) {
    searchLogic += `
      return true if item.${field.name}&.downcase&.include?(lowercase_query)`;
  }
  
  return searchLogic;
}
