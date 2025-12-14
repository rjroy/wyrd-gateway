/**
 * Database migration script for image catalog schema
 *
 * This script creates the SQLite database and applies the schema defined in schema.sql.
 * It is idempotent - can be run multiple times safely using CREATE TABLE IF NOT EXISTS.
 *
 * Usage:
 *   bun run src/db/migrate.ts [database-path]
 *
 * If no database path is provided, uses default: ./data/image-catalog.db
 */

import { Database } from "bun:sqlite";
import { readFileSync } from "fs";
import { dirname, resolve } from "path";
import { mkdirSync, existsSync } from "fs";

/**
 * Default database file location
 */
const DEFAULT_DB_PATH = "./data/image-catalog.db";

/**
 * Get the path to schema.sql relative to this file
 */
function getSchemaPath(): string {
  const schemaPath = resolve(import.meta.dir, "schema.sql");

  if (!existsSync(schemaPath)) {
    throw new Error(`Schema file not found at: ${schemaPath}`);
  }

  return schemaPath;
}

/**
 * Ensure the database directory exists
 */
function ensureDbDirectory(dbPath: string): void {
  const dbDir = dirname(dbPath);

  if (!existsSync(dbDir)) {
    mkdirSync(dbDir, { recursive: true });
    console.log(`Created directory: ${dbDir}`);
  }
}

/**
 * Apply schema migrations to database
 */
function applyMigrations(db: Database): void {
  const schemaPath = getSchemaPath();
  const schema = readFileSync(schemaPath, "utf-8");

  // Remove SQL comments (lines starting with --)
  const cleanedSchema = schema
    .split("\n")
    .filter((line) => !line.trim().startsWith("--"))
    .join("\n");

  // Split schema into individual statements (separated by semicolons)
  // Filter out empty statements
  const statements = cleanedSchema
    .split(";")
    .map((stmt) => stmt.trim())
    .filter((stmt) => stmt.length > 0);

  console.log(`Applying ${statements.length} schema statements...`);

  // Execute each statement
  for (const statement of statements) {
    try {
      db.run(statement);
      console.log(`  ✓ Executed: ${statement.substring(0, 50)}...`);
    } catch (error) {
      // Re-throw with context
      throw new Error(
        `Failed to execute statement:\n${statement}\n\nError: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  console.log("Schema applied successfully");
}

/**
 * Verify schema was created correctly
 */
function verifySchema(db: Database): void {
  // Check that the images table exists
  const tableCheck = db
    .query<{ name: string }, []>(
      "SELECT name FROM sqlite_master WHERE type='table' AND name='images'",
    )
    .get();

  if (!tableCheck) {
    throw new Error("Failed to create images table");
  }

  // Check that indexes exist
  const indexCheck = db
    .query<{ name: string }, []>(
      "SELECT name FROM sqlite_master WHERE type='index' AND name IN ('idx_mood_genre_region', 'idx_created_at')",
    )
    .all();

  if (indexCheck.length !== 2) {
    throw new Error(`Expected 2 indexes, found ${indexCheck.length}`);
  }

  console.log("Schema verification passed");
}

/**
 * Main migration function
 */
export function migrate(dbPath: string = DEFAULT_DB_PATH): void {
  const resolvedPath = resolve(dbPath);

  console.log(`Starting migration for database: ${resolvedPath}`);

  try {
    // Ensure directory exists
    ensureDbDirectory(resolvedPath);

    // Open/create database
    const db = new Database(resolvedPath);

    // Enable foreign keys (best practice)
    db.run("PRAGMA foreign_keys = ON");

    // Enable WAL mode for better concurrent access
    db.run("PRAGMA journal_mode = WAL");

    console.log("Database opened successfully");

    // Apply migrations
    applyMigrations(db);

    // Verify schema
    verifySchema(db);

    // Close database
    db.close();

    console.log("\nMigration completed successfully!");
    console.log(`Database location: ${resolvedPath}`);
  } catch (error) {
    console.error("\nMigration failed:");
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

/**
 * CLI entry point
 */
if (import.meta.main) {
  const dbPath = process.argv[2] || DEFAULT_DB_PATH;
  migrate(dbPath);
}
