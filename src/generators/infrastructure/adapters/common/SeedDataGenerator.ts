/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates seed data files for various programming languages
 * with realistic test data based on field types and metadata.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";
import { TableMetadata, FieldMetadata } from "../../../../metadata";

export function generateSeedData(t: Table, tableMetadata?: TableMetadata): string {
  const className = toPascal(t.name);
  const displayName = tableMetadata?.displayName || className;
  const seedCount = tableMetadata?.seed?.count || 10;
  
  return `import 'dart:math';
import '../models/${t.name}_model.dart';

class ${className}SeedData {
  static final Random _random = Random();
  
  static List<${className}> generate${seedCount}() {
    return List.generate(${seedCount}, (index) => _generate${className}(index));
  }
  
  static ${className} _generate${className}(int index) {
    return ${className}(
${generateSeedFields(t, tableMetadata)}
    );
  }
  
  static ${className} generateRandom() {
    return _generate${className}(_random.nextInt(1000));
  }
  
  static List<${className}> generateCustom(int count) {
    return List.generate(count, (index) => _generate${className}(index));
  }
}

// Faker-like data generation utilities
class FakerData {
  static final List<String> _firstNames = [
    'John', 'Jane', 'Michael', 'Sarah', 'David', 'Emily', 'James', 'Jessica',
    'Robert', 'Ashley', 'William', 'Amanda', 'Richard', 'Jennifer', 'Charles',
    'Lisa', 'Joseph', 'Nancy', 'Thomas', 'Karen', 'Christopher', 'Betty',
    'Daniel', 'Helen', 'Paul', 'Sandra', 'Mark', 'Donna', 'Donald', 'Carol'
  ];
  
  static final List<String> _lastNames = [
    'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller',
    'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez',
    'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin'
  ];
  
  static final List<String> _companies = [
    'Acme Corp', 'Tech Solutions', 'Global Systems', 'Innovation Labs',
    'Digital Dynamics', 'Future Tech', 'Smart Solutions', 'Data Systems',
    'Cloud Computing', 'AI Innovations', 'Blockchain Tech', 'Quantum Labs'
  ];
  
  static final List<String> _cities = [
    'New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia',
    'San Antonio', 'San Diego', 'Dallas', 'San Jose', 'Austin', 'Jacksonville',
    'Fort Worth', 'Columbus', 'Charlotte', 'San Francisco', 'Indianapolis',
    'Seattle', 'Denver', 'Washington', 'Boston', 'El Paso', 'Nashville'
  ];
  
  static final List<String> _countries = [
    'United States', 'Canada', 'United Kingdom', 'Germany', 'France',
    'Italy', 'Spain', 'Netherlands', 'Sweden', 'Norway', 'Denmark',
    'Australia', 'Japan', 'South Korea', 'Singapore', 'Brazil', 'Mexico'
  ];
  
  static final List<String> _domains = [
    'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'icloud.com',
    'company.com', 'business.org', 'enterprise.net', 'corporate.io'
  ];
  
  static String get firstName => _firstNames[_random.nextInt(_firstNames.length)];
  static String get lastName => _lastNames[_random.nextInt(_lastNames.length)];
  static String get fullName => '\$firstName \$lastName';
  static String get company => _companies[_random.nextInt(_companies.length)];
  static String get city => _cities[_random.nextInt(_cities.length)];
  static String get country => _countries[_random.nextInt(_countries.length)];
  static String get email => '\${firstName.toLowerCase()}.\${lastName.toLowerCase()}@\${_domains[_random.nextInt(_domains.length)]}';
  static String get phone => '+1-\${_random.nextInt(900) + 100}-\${_random.nextInt(900) + 100}-\${_random.nextInt(9000) + 1000}';
  static String get address => '\${_random.nextInt(9999) + 1} \${_getStreetName()} St';
  static String get zipCode => '\${_random.nextInt(90000) + 10000}';
  static String get website => 'https://www.\${_getCompanySlug()}.com';
  static String get description => _getRandomDescription();
  static String get title => _getRandomTitle();
  static DateTime get pastDate => DateTime.now().subtract(Duration(days: _random.nextInt(365)));
  static DateTime get futureDate => DateTime.now().add(Duration(days: _random.nextInt(365)));
  static DateTime get recentDate => DateTime.now().subtract(Duration(hours: _random.nextInt(24)));
  static int get randomInt => _random.nextInt(1000);
  static double get randomDouble => _random.nextDouble() * 100;
  static bool get randomBool => _random.nextBool();
  
  static final Random _random = Random();
  
  static String _getStreetName() {
    final streets = ['Main', 'Oak', 'Pine', 'Elm', 'Cedar', 'Maple', 'First', 'Second', 'Third', 'Park'];
    return streets[_random.nextInt(streets.length)];
  }
  
  static String _getCompanySlug() {
    return company.toLowerCase().replaceAll(' ', '-').replaceAll('&', 'and');
  }
  
  static String _getRandomDescription() {
    final descriptions = [
      'A comprehensive solution for modern businesses',
      'Innovative technology that drives results',
      'Cutting-edge features for enhanced productivity',
      'Reliable and scalable platform for growth',
      'Advanced tools for professional development',
      'Streamlined processes for better efficiency',
      'User-friendly interface with powerful capabilities',
      'Robust system designed for enterprise needs'
    ];
    return descriptions[_random.nextInt(descriptions.length)];
  }
  
  static String _getRandomTitle() {
    final titles = [
      'Senior Software Engineer',
      'Product Manager',
      'UX Designer',
      'Data Scientist',
      'Marketing Specialist',
      'Sales Representative',
      'Project Coordinator',
      'Business Analyst',
      'Quality Assurance Engineer',
      'DevOps Engineer',
      'Frontend Developer',
      'Backend Developer',
      'Full Stack Developer',
      'System Administrator',
      'Database Administrator'
    ];
    return titles[_random.nextInt(titles.length)];
  }
}`;
}

function generateSeedFields(t: Table, tableMetadata?: TableMetadata): string {
  let out = '';
  
  t.columns.forEach(column => {
    const fieldMetadata = tableMetadata?.fields[column.name];
    const seedValue = generateSeedValue(column, fieldMetadata);
    out += `      ${column.name}: ${seedValue},\n`;
  });
  
  return out;
}

function generateSeedValue(column: any, fieldMetadata: FieldMetadata | undefined): string {
  const seedConfig = fieldMetadata?.seed;
  
  if (seedConfig?.type === 'fixed' && seedConfig.value !== undefined) {
    return formatSeedValue(seedConfig.value, column.protoType);
  }
  
  if (seedConfig?.type === 'sequence') {
    return formatSeedValue('index + 1', column.protoType);
  }
  
  if (seedConfig?.type === 'faker' && seedConfig.fakerType) {
    return generateFakerValue(seedConfig.fakerType, column.protoType);
  }
  
  // Default random generation
  return generateRandomValue(column.protoType, column.name);
}

function generateFakerValue(fakerType: string, protoType: string): string {
  const fakerMap: { [key: string]: string } = {
    'internet.email': 'FakerData.email',
    'name.fullName': 'FakerData.fullName',
    'name.firstName': 'FakerData.firstName',
    'name.lastName': 'FakerData.lastName',
    'phone.phoneNumber': 'FakerData.phone',
    'address.streetAddress': 'FakerData.address',
    'address.city': 'FakerData.city',
    'address.country': 'FakerData.country',
    'internet.url': 'FakerData.website',
    'lorem.paragraph': 'FakerData.description',
    'lorem.sentence': 'FakerData.title',
    'date.past': 'FakerData.pastDate',
    'date.recent': 'FakerData.recentDate',
    'datatype.number': 'FakerData.randomInt',
    'datatype.float': 'FakerData.randomDouble',
    'datatype.boolean': 'FakerData.randomBool',
    'lorem.word': 'FakerData.title',
  };
  
  return fakerMap[fakerType] || generateRandomValue(protoType, '');
}

function generateRandomValue(protoType: string, fieldName: string): string {
  const lowerFieldName = fieldName.toLowerCase();
  
  // Field-specific patterns
  if (lowerFieldName.includes('email')) return 'FakerData.email';
  if (lowerFieldName.includes('name')) return 'FakerData.fullName';
  if (lowerFieldName.includes('first_name')) return 'FakerData.firstName';
  if (lowerFieldName.includes('last_name')) return 'FakerData.lastName';
  if (lowerFieldName.includes('phone')) return 'FakerData.phone';
  if (lowerFieldName.includes('address')) return 'FakerData.address';
  if (lowerFieldName.includes('city')) return 'FakerData.city';
  if (lowerFieldName.includes('country')) return 'FakerData.country';
  if (lowerFieldName.includes('url') || lowerFieldName.includes('website')) return 'FakerData.website';
  if (lowerFieldName.includes('description')) return 'FakerData.description';
  if (lowerFieldName.includes('title')) return 'FakerData.title';
  if (lowerFieldName.includes('company')) return 'FakerData.company';
  if (lowerFieldName.includes('date')) return 'FakerData.pastDate';
  if (lowerFieldName.includes('time')) return 'FakerData.recentDate';
  
  // Type-based patterns
  switch (protoType) {
    case 'string':
      return 'FakerData.title';
    case 'int32':
    case 'int64':
      return 'FakerData.randomInt';
    case 'double':
    case 'float':
      return 'FakerData.randomDouble';
    case 'bool':
      return 'FakerData.randomBool';
    default:
      return 'FakerData.title';
  }
}

function formatSeedValue(value: any, protoType: string): string {
  switch (protoType) {
    case 'string':
      return `'${value}'`;
    case 'int32':
    case 'int64':
      return value.toString();
    case 'double':
    case 'float':
      return value.toString();
    case 'bool':
      return value.toString();
    default:
      return `'${value}'`;
  }
}

export function generateSeedDataForLanguage(t: Table, tableMetadata: TableMetadata | undefined, language: string): string {
  switch (language) {
    case 'dart':
      return generateSeedData(t, tableMetadata);
    case 'typescript':
      return generateTypeScriptSeedData(t, tableMetadata);
    case 'javascript':
      return generateJavaScriptSeedData(t, tableMetadata);
    case 'python':
      return generatePythonSeedData(t, tableMetadata);
    case 'java':
      return generateJavaSeedData(t, tableMetadata);
    case 'csharp':
      return generateCSharpSeedData(t, tableMetadata);
    case 'go':
      return generateGoSeedData(t, tableMetadata);
    case 'rust':
      return generateRustSeedData(t, tableMetadata);
    case 'php':
      return generatePHPSeedData(t, tableMetadata);
    case 'ruby':
      return generateRubySeedData(t, tableMetadata);
    case 'kotlin':
      return generateKotlinSeedData(t, tableMetadata);
    case 'swift':
      return generateSwiftSeedData(t, tableMetadata);
    default:
      return generateSeedData(t, tableMetadata);
  }
}

function generateTypeScriptSeedData(t: Table, tableMetadata?: TableMetadata): string {
  const className = toPascal(t.name);
  const seedCount = tableMetadata?.seed?.count || 10;
  
  return `import { ${className} } from '../models/${t.name}.model';

export class ${className}SeedData {
  static generate${seedCount}(): ${className}[] {
    return Array.from({ length: ${seedCount} }, (_, index) => this.generate${className}(index));
  }
  
  static generate${className}(index: number): ${className} {
    return {
${generateTypeScriptSeedFields(t, tableMetadata)}
    };
  }
  
  static generateRandom(): ${className} {
    return this.generate${className}(Math.floor(Math.random() * 1000));
  }
  
  static generateCustom(count: number): ${className}[] {
    return Array.from({ length: count }, (_, index) => this.generate${className}(index));
  }
}

// Faker-like data generation utilities
export class FakerData {
  private static firstNames = [
    'John', 'Jane', 'Michael', 'Sarah', 'David', 'Emily', 'James', 'Jessica',
    'Robert', 'Ashley', 'William', 'Amanda', 'Richard', 'Jennifer', 'Charles',
    'Lisa', 'Joseph', 'Nancy', 'Thomas', 'Karen', 'Christopher', 'Betty',
    'Daniel', 'Helen', 'Paul', 'Sandra', 'Mark', 'Donna', 'Donald', 'Carol'
  ];
  
  private static lastNames = [
    'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller',
    'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez',
    'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin'
  ];
  
  private static companies = [
    'Acme Corp', 'Tech Solutions', 'Global Systems', 'Innovation Labs',
    'Digital Dynamics', 'Future Tech', 'Smart Solutions', 'Data Systems',
    'Cloud Computing', 'AI Innovations', 'Blockchain Tech', 'Quantum Labs'
  ];
  
  private static cities = [
    'New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia',
    'San Antonio', 'San Diego', 'Dallas', 'San Jose', 'Austin', 'Jacksonville',
    'Fort Worth', 'Columbus', 'Charlotte', 'San Francisco', 'Indianapolis',
    'Seattle', 'Denver', 'Washington', 'Boston', 'El Paso', 'Nashville'
  ];
  
  private static countries = [
    'United States', 'Canada', 'United Kingdom', 'Germany', 'France',
    'Italy', 'Spain', 'Netherlands', 'Sweden', 'Norway', 'Denmark',
    'Australia', 'Japan', 'South Korea', 'Singapore', 'Brazil', 'Mexico'
  ];
  
  private static domains = [
    'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'icloud.com',
    'company.com', 'business.org', 'enterprise.net', 'corporate.io'
  ];
  
  static get firstName(): string {
    return this.firstNames[Math.floor(Math.random() * this.firstNames.length)];
  }
  
  static get lastName(): string {
    return this.lastNames[Math.floor(Math.random() * this.lastNames.length)];
  }
  
  static get fullName(): string {
    return \`\${this.firstName} \${this.lastName}\`;
  }
  
  static get company(): string {
    return this.companies[Math.floor(Math.random() * this.companies.length)];
  }
  
  static get city(): string {
    return this.cities[Math.floor(Math.random() * this.cities.length)];
  }
  
  static get country(): string {
    return this.countries[Math.floor(Math.random() * this.countries.length)];
  }
  
  static get email(): string {
    return \`\${this.firstName.toLowerCase()}.\${this.lastName.toLowerCase()}@\${this.domains[Math.floor(Math.random() * this.domains.length)]}\`;
  }
  
  static get phone(): string {
    return \`+1-\${Math.floor(Math.random() * 900) + 100}-\${Math.floor(Math.random() * 900) + 100}-\${Math.floor(Math.random() * 9000) + 1000}\`;
  }
  
  static get address(): string {
    return \`\${Math.floor(Math.random() * 9999) + 1} \${this.getStreetName()} St\`;
  }
  
  static get zipCode(): string {
    return \`\${Math.floor(Math.random() * 90000) + 10000}\`;
  }
  
  static get website(): string {
    return \`https://www.\${this.getCompanySlug()}.com\`;
  }
  
  static get description(): string {
    return this.getRandomDescription();
  }
  
  static get title(): string {
    return this.getRandomTitle();
  }
  
  static get pastDate(): Date {
    return new Date(Date.now() - Math.floor(Math.random() * 365 * 24 * 60 * 60 * 1000));
  }
  
  static get futureDate(): Date {
    return new Date(Date.now() + Math.floor(Math.random() * 365 * 24 * 60 * 60 * 1000));
  }
  
  static get recentDate(): Date {
    return new Date(Date.now() - Math.floor(Math.random() * 24 * 60 * 60 * 1000));
  }
  
  static get randomInt(): number {
    return Math.floor(Math.random() * 1000);
  }
  
  static get randomDouble(): number {
    return Math.random() * 100;
  }
  
  static get randomBool(): boolean {
    return Math.random() > 0.5;
  }
  
  private static getStreetName(): string {
    const streets = ['Main', 'Oak', 'Pine', 'Elm', 'Cedar', 'Maple', 'First', 'Second', 'Third', 'Park'];
    return streets[Math.floor(Math.random() * streets.length)];
  }
  
  private static getCompanySlug(): string {
    return this.company.toLowerCase().replace(/\\s+/g, '-').replace(/&/g, 'and');
  }
  
  private static getRandomDescription(): string {
    const descriptions = [
      'A comprehensive solution for modern businesses',
      'Innovative technology that drives results',
      'Cutting-edge features for enhanced productivity',
      'Reliable and scalable platform for growth',
      'Advanced tools for professional development',
      'Streamlined processes for better efficiency',
      'User-friendly interface with powerful capabilities',
      'Robust system designed for enterprise needs'
    ];
    return descriptions[Math.floor(Math.random() * descriptions.length)];
  }
  
  private static getRandomTitle(): string {
    const titles = [
      'Senior Software Engineer', 'Product Manager', 'UX Designer', 'Data Scientist',
      'Marketing Specialist', 'Sales Representative', 'Project Coordinator',
      'Business Analyst', 'Quality Assurance Engineer', 'DevOps Engineer',
      'Frontend Developer', 'Backend Developer', 'Full Stack Developer',
      'System Administrator', 'Database Administrator'
    ];
    return titles[Math.floor(Math.random() * titles.length)];
  }
}`;
}

function generateTypeScriptSeedFields(t: Table, tableMetadata?: TableMetadata): string {
  let out = '';
  
  t.columns.forEach(column => {
    const fieldMetadata = tableMetadata?.fields[column.name];
    const seedValue = generateSeedValue(column, fieldMetadata);
    out += `      ${column.name}: ${seedValue},\n`;
  });
  
  return out;
}

// Placeholder functions for other languages
function generateJavaScriptSeedData(t: Table, tableMetadata?: TableMetadata): string {
  return generateTypeScriptSeedData(t, tableMetadata).replace(/export /g, '');
}

function generatePythonSeedData(t: Table, tableMetadata?: TableMetadata): string {
  const className = toPascal(t.name);
  const seedCount = tableMetadata?.seed?.count || 10;
  
  return `import random
from datetime import datetime, timedelta
from typing import List
from ..models.${t.name} import ${className}

class ${className}SeedData:
    @staticmethod
    def generate_${seedCount}() -> List[${className}]:
        return [${className}SeedData.generate_${className}(i) for i in range(${seedCount})]
    
    @staticmethod
    def generate_${className}(index: int) -> ${className}:
        return ${className}(
${generatePythonSeedFields(t, tableMetadata)}
        )
    
    @staticmethod
    def generate_random() -> ${className}:
        return ${className}SeedData.generate_${className}(random.randint(0, 1000))
    
    @staticmethod
    def generate_custom(count: int) -> List[${className}]:
        return [${className}SeedData.generate_${className}(i) for i in range(count)]

class FakerData:
    first_names = [
        'John', 'Jane', 'Michael', 'Sarah', 'David', 'Emily', 'James', 'Jessica',
        'Robert', 'Ashley', 'William', 'Amanda', 'Richard', 'Jennifer', 'Charles',
        'Lisa', 'Joseph', 'Nancy', 'Thomas', 'Karen', 'Christopher', 'Betty',
        'Daniel', 'Helen', 'Paul', 'Sandra', 'Mark', 'Donna', 'Donald', 'Carol'
    ]
    
    last_names = [
        'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller',
        'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez',
        'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin'
    ]
    
    companies = [
        'Acme Corp', 'Tech Solutions', 'Global Systems', 'Innovation Labs',
        'Digital Dynamics', 'Future Tech', 'Smart Solutions', 'Data Systems',
        'Cloud Computing', 'AI Innovations', 'Blockchain Tech', 'Quantum Labs'
    ]
    
    cities = [
        'New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia',
        'San Antonio', 'San Diego', 'Dallas', 'San Jose', 'Austin', 'Jacksonville',
        'Fort Worth', 'Columbus', 'Charlotte', 'San Francisco', 'Indianapolis',
        'Seattle', 'Denver', 'Washington', 'Boston', 'El Paso', 'Nashville'
    ]
    
    countries = [
        'United States', 'Canada', 'United Kingdom', 'Germany', 'France',
        'Italy', 'Spain', 'Netherlands', 'Sweden', 'Norway', 'Denmark',
        'Australia', 'Japan', 'South Korea', 'Singapore', 'Brazil', 'Mexico'
    ]
    
    domains = [
        'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'icloud.com',
        'company.com', 'business.org', 'enterprise.net', 'corporate.io'
    ]
    
    @classmethod
    def first_name(cls) -> str:
        return random.choice(cls.first_names)
    
    @classmethod
    def last_name(cls) -> str:
        return random.choice(cls.last_names)
    
    @classmethod
    def full_name(cls) -> str:
        return f"{cls.first_name()} {cls.last_name()}"
    
    @classmethod
    def company(cls) -> str:
        return random.choice(cls.companies)
    
    @classmethod
    def city(cls) -> str:
        return random.choice(cls.cities)
    
    @classmethod
    def country(cls) -> str:
        return random.choice(cls.countries)
    
    @classmethod
    def email(cls) -> str:
        return f"{cls.first_name().lower()}.{cls.last_name().lower()}@{random.choice(cls.domains)}"
    
    @classmethod
    def phone(cls) -> str:
        return f"+1-{random.randint(100, 999)}-{random.randint(100, 999)}-{random.randint(1000, 9999)}"
    
    @classmethod
    def address(cls) -> str:
        return f"{random.randint(1, 9999)} {cls._get_street_name()} St"
    
    @classmethod
    def zip_code(cls) -> str:
        return f"{random.randint(10000, 99999)}"
    
    @classmethod
    def website(cls) -> str:
        return f"https://www.{cls._get_company_slug()}.com"
    
    @classmethod
    def description(cls) -> str:
        return cls._get_random_description()
    
    @classmethod
    def title(cls) -> str:
        return cls._get_random_title()
    
    @classmethod
    def past_date(cls) -> datetime:
        return datetime.now() - timedelta(days=random.randint(0, 365))
    
    @classmethod
    def future_date(cls) -> datetime:
        return datetime.now() + timedelta(days=random.randint(0, 365))
    
    @classmethod
    def recent_date(cls) -> datetime:
        return datetime.now() - timedelta(hours=random.randint(0, 24))
    
    @classmethod
    def random_int(cls) -> int:
        return random.randint(0, 1000)
    
    @classmethod
    def random_float(cls) -> float:
        return random.random() * 100
    
    @classmethod
    def random_bool(cls) -> bool:
        return random.choice([True, False])
    
    @classmethod
    def _get_street_name(cls) -> str:
        streets = ['Main', 'Oak', 'Pine', 'Elm', 'Cedar', 'Maple', 'First', 'Second', 'Third', 'Park']
        return random.choice(streets)
    
    @classmethod
    def _get_company_slug(cls) -> str:
        return cls.company().lower().replace(' ', '-').replace('&', 'and')
    
    @classmethod
    def _get_random_description(cls) -> str:
        descriptions = [
            'A comprehensive solution for modern businesses',
            'Innovative technology that drives results',
            'Cutting-edge features for enhanced productivity',
            'Reliable and scalable platform for growth',
            'Advanced tools for professional development',
            'Streamlined processes for better efficiency',
            'User-friendly interface with powerful capabilities',
            'Robust system designed for enterprise needs'
        ]
        return random.choice(descriptions)
    
    @classmethod
    def _get_random_title(cls) -> str:
        titles = [
            'Senior Software Engineer', 'Product Manager', 'UX Designer', 'Data Scientist',
            'Marketing Specialist', 'Sales Representative', 'Project Coordinator',
            'Business Analyst', 'Quality Assurance Engineer', 'DevOps Engineer',
            'Frontend Developer', 'Backend Developer', 'Full Stack Developer',
            'System Administrator', 'Database Administrator'
        ]
        return random.choice(titles)
`;
}

function generatePythonSeedFields(t: Table, tableMetadata?: TableMetadata): string {
  let out = '';
  
  t.columns.forEach(column => {
    const fieldMetadata = tableMetadata?.fields[column.name];
    const seedValue = generatePythonSeedValue(column, fieldMetadata);
    out += `            ${column.name}=${seedValue},\n`;
  });
  
  return out;
}

function generatePythonSeedValue(column: any, fieldMetadata: FieldMetadata | undefined): string {
  const seedConfig = fieldMetadata?.seed;
  
  if (seedConfig?.type === 'fixed' && seedConfig.value !== undefined) {
    return formatPythonSeedValue(seedConfig.value, column.protoType);
  }
  
  if (seedConfig?.type === 'sequence') {
    return formatPythonSeedValue('index + 1', column.protoType);
  }
  
  if (seedConfig?.type === 'faker' && seedConfig.fakerType) {
    return generatePythonFakerValue(seedConfig.fakerType, column.protoType);
  }
  
  // Default random generation
  return generatePythonRandomValue(column.protoType, column.name);
}

function generatePythonFakerValue(fakerType: string, protoType: string): string {
  const fakerMap: { [key: string]: string } = {
    'internet.email': 'FakerData.email()',
    'name.fullName': 'FakerData.full_name()',
    'name.firstName': 'FakerData.first_name()',
    'name.lastName': 'FakerData.last_name()',
    'phone.phoneNumber': 'FakerData.phone()',
    'address.streetAddress': 'FakerData.address()',
    'address.city': 'FakerData.city()',
    'address.country': 'FakerData.country()',
    'internet.url': 'FakerData.website()',
    'lorem.paragraph': 'FakerData.description()',
    'lorem.sentence': 'FakerData.title()',
    'date.past': 'FakerData.past_date()',
    'date.recent': 'FakerData.recent_date()',
    'datatype.number': 'FakerData.random_int()',
    'datatype.float': 'FakerData.random_float()',
    'datatype.boolean': 'FakerData.random_bool()',
    'lorem.word': 'FakerData.title()',
  };
  
  return fakerMap[fakerType] || generatePythonRandomValue(protoType, '');
}

function generatePythonRandomValue(protoType: string, fieldName: string): string {
  const lowerFieldName = fieldName.toLowerCase();
  
  // Field-specific patterns
  if (lowerFieldName.includes('email')) return 'FakerData.email()';
  if (lowerFieldName.includes('name')) return 'FakerData.full_name()';
  if (lowerFieldName.includes('first_name')) return 'FakerData.first_name()';
  if (lowerFieldName.includes('last_name')) return 'FakerData.last_name()';
  if (lowerFieldName.includes('phone')) return 'FakerData.phone()';
  if (lowerFieldName.includes('address')) return 'FakerData.address()';
  if (lowerFieldName.includes('city')) return 'FakerData.city()';
  if (lowerFieldName.includes('country')) return 'FakerData.country()';
  if (lowerFieldName.includes('url') || lowerFieldName.includes('website')) return 'FakerData.website()';
  if (lowerFieldName.includes('description')) return 'FakerData.description()';
  if (lowerFieldName.includes('title')) return 'FakerData.title()';
  if (lowerFieldName.includes('company')) return 'FakerData.company()';
  if (lowerFieldName.includes('date')) return 'FakerData.past_date()';
  if (lowerFieldName.includes('time')) return 'FakerData.recent_date()';
  
  // Type-based patterns
  switch (protoType) {
    case 'string':
      return 'FakerData.title()';
    case 'int32':
    case 'int64':
      return 'FakerData.random_int()';
    case 'double':
    case 'float':
      return 'FakerData.random_float()';
    case 'bool':
      return 'FakerData.random_bool()';
    default:
      return 'FakerData.title()';
  }
}

function formatPythonSeedValue(value: any, protoType: string): string {
  switch (protoType) {
    case 'string':
      return `'${value}'`;
    case 'int32':
    case 'int64':
      return value.toString();
    case 'double':
    case 'float':
      return value.toString();
    case 'bool':
      return value.toString();
    default:
      return `'${value}'`;
  }
}

// Placeholder functions for other languages
function generateJavaSeedData(t: Table, tableMetadata?: TableMetadata): string {
  return `// Java seed data generation - placeholder`;
}

function generateCSharpSeedData(t: Table, tableMetadata?: TableMetadata): string {
  return `// C# seed data generation - placeholder`;
}

function generateGoSeedData(t: Table, tableMetadata?: TableMetadata): string {
  return `// Go seed data generation - placeholder`;
}

function generateRustSeedData(t: Table, tableMetadata?: TableMetadata): string {
  return `// Rust seed data generation - placeholder`;
}

function generatePHPSeedData(t: Table, tableMetadata?: TableMetadata): string {
  return `// PHP seed data generation - placeholder`;
}

function generateRubySeedData(t: Table, tableMetadata?: TableMetadata): string {
  return `// Ruby seed data generation - placeholder`;
}

function generateKotlinSeedData(t: Table, tableMetadata?: TableMetadata): string {
  return `// Kotlin seed data generation - placeholder`;
}

function generateSwiftSeedData(t: Table, tableMetadata?: TableMetadata): string {
  return `// Swift seed data generation - placeholder`;
}
