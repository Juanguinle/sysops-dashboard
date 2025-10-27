#!/usr/bin/env node

/**
 * Schema Validation Script
 * 
 * Validates all JSON schema files in /schemas directory
 * Usage: npm run validate:schemas
 */

const fs = require('fs');
const path = require('path');
const Ajv = require('ajv');
const addFormats = require('ajv-formats');

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);

const SCHEMAS_DIR = path.join(__dirname, '../schemas');

function validateSchemaFile(filePath) {
  try {
    const schemaContent = fs.readFileSync(filePath, 'utf8');
    const schema = JSON.parse(schemaContent);
    
    // Validate that it's a valid JSON Schema
    ajv.compile(schema);
    
    return { valid: true, file: filePath };
  } catch (error) {
    return { 
      valid: false, 
      file: filePath, 
      error: error.message 
    };
  }
}

function getAllSchemaFiles(dir) {
  const files = fs.readdirSync(dir);
  return files
    .filter(file => file.endsWith('.json'))
    .map(file => path.join(dir, file));
}

function main() {
  console.log('Validating JSON schemas...\n');
  
  const schemaFiles = getAllSchemaFiles(SCHEMAS_DIR);
  const results = schemaFiles.map(validateSchemaFile);
  
  const valid = results.filter(r => r.valid);
  const invalid = results.filter(r => !r.valid);
  
  console.log(`✓ Valid schemas: ${valid.length}`);
  valid.forEach(r => {
    const fileName = path.basename(r.file);
    console.log(`  - ${fileName}`);
  });
  
  if (invalid.length > 0) {
    console.log(`\n✗ Invalid schemas: ${invalid.length}`);
    invalid.forEach(r => {
      const fileName = path.basename(r.file);
      console.log(`  - ${fileName}`);
      console.log(`    Error: ${r.error}`);
    });
    process.exit(1);
  }
  
  console.log('\n✓ All schemas are valid!');
  process.exit(0);
}

if (require.main === module) {
  main();
}

module.exports = { validateSchemaFile, getAllSchemaFiles };
