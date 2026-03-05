import { pool } from '../config/db';
import * as fs from 'fs';
import * as path from 'path';

async function migrate() {
  try {
    console.log('Running database migrations...');
    
    // Read schema file
    const schemaPath = path.join(__dirname, '../../database/schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf-8');
    
    // Remove comments and split by semicolon
    const cleanedSchema = schema
      .replace(/\/\*[\s\S]*?\*\//g, '') // Remove block comments
      .replace(/--.*$/gm, '') // Remove line comments
      .trim();
    
    // Split by semicolon and filter valid statements
    const statements = cleanedSchema
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && (
        s.toUpperCase().startsWith('CREATE') ||
        s.toUpperCase().startsWith('DROP') ||
        s.toUpperCase().startsWith('INSERT') ||
        s.toUpperCase().startsWith('UPDATE') ||
        s.toUpperCase().startsWith('DELETE')
      ));
    
    for (const statement of statements) {
      try {
        await pool.execute(statement);
        console.log('Executed:', statement.substring(0, 60) + '...');
      } catch (error: any) {
        // Ignore "already exists" errors for CREATE statements
        if (error.code === 'ER_TABLE_EXISTS_ERROR' || error.code === 'ER_DUP_ENTRY') {
          console.log('Skipping (already exists):', statement.substring(0, 40) + '...');
        } else {
          console.error('Error executing statement:', error.message);
          console.error('Statement:', statement.substring(0, 100));
        }
      }
    }
    
    console.log('Migrations completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

migrate();
