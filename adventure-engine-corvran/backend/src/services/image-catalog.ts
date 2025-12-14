/**
 * Image Catalog Service
 *
 * Provides database operations for the image catalog, which stores metadata
 * about mood/genre/region-tagged background images. Uses SQLite via bun:sqlite.
 *
 * Security: Validates file paths to prevent directory traversal attacks.
 */

import { Database } from "bun:sqlite";
import { resolve, dirname } from "path";
import { existsSync, mkdirSync } from "fs";
import type { ThemeMood, Genre, Region } from "../../../shared/protocol";

/**
 * Default database file location
 */
const DEFAULT_DB_PATH = "./data/image-catalog.db";

/**
 * Image record structure returned from database queries
 */
interface ImageRecord {
  id: string;
  mood: ThemeMood;
  genre: Genre;
  region: Region;
  file_path: string;
  prompt: string | null;
  created_at: string;
}

/**
 * Service for querying and storing background image metadata in SQLite.
 */
export class ImageCatalogService {
  private db: Database;
  private dbPath: string;

  /**
   * Create a new ImageCatalogService instance.
   *
   * @param dbPath - Path to SQLite database file (defaults to ./data/image-catalog.db)
   * @throws Error if database file doesn't exist or schema is invalid
   */
  constructor(dbPath: string = DEFAULT_DB_PATH) {
    this.dbPath = resolve(dbPath);

    // Ensure database directory exists
    this.ensureDbDirectory();

    // Open database connection
    this.db = new Database(this.dbPath);

    // Enable performance optimizations
    this.db.run("PRAGMA foreign_keys = ON");
    this.db.run("PRAGMA journal_mode = WAL");

    // Verify schema exists
    this.verifySchema();
  }

  /**
   * Find an existing image matching the given mood, genre, and region.
   *
   * @param mood - Theme mood state
   * @param genre - Genre classification
   * @param region - Region/location type
   * @returns Image file path if found, null otherwise
   */
  findImage(mood: ThemeMood, genre: Genre, region: Region): string | null {
    const query = this.db.query<ImageRecord, [string, string, string]>(
      "SELECT * FROM images WHERE mood = ?1 AND genre = ?2 AND region = ?3"
    );

    const result = query.get(mood, genre, region);

    if (!result) {
      return null;
    }

    // Validate path before returning
    if (!this.isValidPath(result.file_path)) {
      console.warn(
        `Invalid path found in database for ${mood}/${genre}/${region}: ${result.file_path}`
      );
      return null;
    }

    return result.file_path;
  }

  /**
   * Store a new image record in the catalog.
   *
   * @param mood - Theme mood state
   * @param genre - Genre classification
   * @param region - Region/location type
   * @param filePath - Absolute or relative path to the image file
   * @param prompt - Optional generation prompt used to create the image
   * @throws Error if path is invalid or database insert fails
   */
  storeImage(
    mood: ThemeMood,
    genre: Genre,
    region: Region,
    filePath: string,
    prompt?: string
  ): void {
    // Validate path for security
    if (!this.isValidPath(filePath)) {
      throw new Error(
        `Invalid file path: ${filePath}. Paths containing '..' are not allowed.`
      );
    }

    // Generate unique ID for this image
    const id = `${mood}-${genre}-${region}-${Date.now()}`;
    const createdAt = new Date().toISOString();

    const insert = this.db.query<
      void,
      [string, string, string, string, string, string | null, string]
    >(
      `INSERT INTO images (id, mood, genre, region, file_path, prompt, created_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
       ON CONFLICT(mood, genre, region) DO UPDATE SET
         file_path = excluded.file_path,
         prompt = excluded.prompt,
         created_at = excluded.created_at`
    );

    insert.run(id, mood, genre, region, filePath, prompt ?? null, createdAt);
  }

  /**
   * Get fallback image path for a given mood.
   * These are default images used when generation fails or no catalog entry exists.
   *
   * @param mood - Theme mood state
   * @returns Path to fallback image (relative to backend root)
   */
  getFallback(mood: ThemeMood): string {
    // Fallback images are stored in backend/assets/backgrounds/
    return `./assets/backgrounds/${mood}.jpg`;
  }

  /**
   * Close the database connection.
   * Should be called when shutting down the service.
   */
  close(): void {
    this.db.close();
  }

  /**
   * Ensure the database directory exists, creating it if necessary.
   */
  private ensureDbDirectory(): void {
    const dbDir = dirname(this.dbPath);

    if (!existsSync(dbDir)) {
      mkdirSync(dbDir, { recursive: true });
    }
  }

  /**
   * Verify that the database schema is valid.
   * Checks for existence of images table and required indexes.
   *
   * @throws Error if schema is invalid or missing
   */
  private verifySchema(): void {
    // Check that images table exists
    const tableCheck = this.db
      .query<{ name: string }, []>(
        "SELECT name FROM sqlite_master WHERE type='table' AND name='images'"
      )
      .get();

    if (!tableCheck) {
      throw new Error(
        `Database schema invalid: 'images' table not found at ${this.dbPath}. ` +
          `Run 'bun run src/db/migrate.ts' to initialize the database.`
      );
    }

    // Check that indexes exist
    const indexCheck = this.db
      .query<{ name: string }, []>(
        "SELECT name FROM sqlite_master WHERE type='index' AND name IN ('idx_mood_genre_region', 'idx_created_at')"
      )
      .all();

    if (indexCheck.length !== 2) {
      throw new Error(
        `Database schema invalid: Expected 2 indexes, found ${indexCheck.length} at ${this.dbPath}`
      );
    }
  }

  /**
   * Validate a file path to prevent directory traversal attacks.
   * Rejects paths containing '..' sequences.
   *
   * @param path - File path to validate
   * @returns true if path is valid, false otherwise
   */
  private isValidPath(path: string): boolean {
    // Reject paths containing '..' to prevent directory traversal
    if (path.includes("..")) {
      return false;
    }

    return true;
  }
}
