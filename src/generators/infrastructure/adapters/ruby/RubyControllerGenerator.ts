/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates Ruby controller classes from SQL table definitions
 * with Rails framework and REST API endpoints.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";

export function generateRubyController(t: Table): string {
  const className = toPascal(t.name);
  const repositoryName = `${className}Repository`;
  const primaryKeyField = t.columns.find(col => col.isPrimary)?.name || 'id';
  const primaryKeyType = t.columns.find(col => col.isPrimary)?.protoType === 'int32' ? 'Integer' : 'String';

  return `class ${className}Controller
  def initialize(repository)
    @repository = repository
  end

  # GET /${t.name}s - Get all ${t.name}s
  def get_all_${t.name}s
    begin
      @repository.find_all
    rescue => e
      raise "Failed to fetch ${t.name}s: #{e.message}"
    end
  end

  # GET /${t.name}s/{id} - Get ${t.name} by ID
  def get_${t.name}_by_id(id)
    begin
      @repository.find_by_id(id)
    rescue => e
      raise "Failed to fetch ${t.name} with id #{id}: #{e.message}"
    end
  end

  # POST /${t.name}s - Create new ${t.name}
  def create_${t.name}(${toCamel(t.name)}_data)
    begin
      # Validate required fields
      ${generateRubyValidationLogic(t)}
      
      @repository.create(${toCamel(t.name)}_data)
    rescue => e
      raise "Failed to create ${t.name}: #{e.message}"
    end
  end

  # PUT /${t.name}s/{id} - Update ${t.name}
  def update_${t.name}(id, ${toCamel(t.name)}_data)
    begin
      # Check if exists
      existing = @repository.find_by_id(id)
      if existing.nil?
        raise "${t.name} with id #{id} not found"
      end

      # Update the ID to match the path parameter
      ${toCamel(t.name)}_data[:${primaryKeyField}] = id
      
      @repository.update(${toCamel(t.name)}_data)
    rescue => e
      raise "Failed to update ${t.name} with id #{id}: #{e.message}"
    end
  end

  # DELETE /${t.name}s/{id} - Delete ${t.name}
  def delete_${t.name}(id)
    begin
      existing = @repository.find_by_id(id)
      if existing.nil?
        raise "${t.name} with id #{id} not found"
      end

      @repository.delete(id)
    rescue => e
      raise "Failed to delete ${t.name} with id #{id}: #{e.message}"
    end
  end

  # GET /${t.name}s/search?q={query} - Search ${t.name}s
  def search_${t.name}s(query)
    begin
      @repository.search(query)
    rescue => e
      raise "Failed to search ${t.name}s: #{e.message}"
    end
  end

  # GET /${t.name}s/count - Get total count
  def get_${t.name}_count
    begin
      @repository.count
    rescue => e
      raise "Failed to get ${t.name} count: #{e.message}"
    end
  end

  # PATCH /${t.name}s/{id}/status - Update specific field (example)
  def update_${t.name}_status(id, status)
    begin
      existing = @repository.find_by_id(id)
      if existing.nil?
        raise "${t.name} with id #{id} not found"
      end

      # This would need to be adapted based on your actual status field
      updated = existing.copy_with(/* status: status */ {})
      @repository.update(updated.to_h)
    rescue => e
      raise "Failed to update ${t.name} status: #{e.message}"
    end
  end
end`;
}

function generateRubyValidationLogic(t: Table): string {
  const requiredFields = t.columns.filter(col => !col.isPrimary && col.name !== 'created_at' && col.name !== 'updated_at');
  
  if (requiredFields.length === 0) {
    return '      # No validation needed';
  }

  let validation = '';
  for (const field of requiredFields) {
    const fieldName = field.name;
    validation += `
      if ${toCamel(t.name)}_data[:${fieldName}].nil?
        raise '${fieldName} is required'
      end`;
  }
  
  return validation;
}
