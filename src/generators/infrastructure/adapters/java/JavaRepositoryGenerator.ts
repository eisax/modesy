/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates Java repository classes from SQL table definitions
 * with Spring Data JPA repository pattern.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";

export function generateJavaRepository(t: Table): string {
  const className = toPascal(t.name);
  const repositoryName = `${className}Repository`;
  
  let out = `package com.example.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ${repositoryName} extends JpaRepository<${className}, Long> {
    
    // Find by username
    Optional<${className}> findByUsername(String username);
    
    // Find by email
    Optional<${className}> findByEmail(String email);
    
    // Find active records
    List<${className}> findByIsActiveTrue();
    
    // Find inactive records
    List<${className}> findByIsActiveFalse();
    
    // Custom query example
    @Query("SELECT u FROM ${className} u WHERE u.firstName = :firstName AND u.lastName = :lastName")
    List<${className}> findByFullName(@Param("firstName") String firstName, @Param("lastName") String lastName);
    
    // Count active records
    @Query("SELECT COUNT(u) FROM ${className} u WHERE u.isActive = true")
    long countActiveRecords();
    
    // Find by partial name match
    @Query("SELECT u FROM ${className} u WHERE u.firstName LIKE %:name% OR u.lastName LIKE %:name%")
    List<${className}> findByNameContaining(@Param("name") String name);
}`;

  return out;
}
