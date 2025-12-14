// Image Catalog Service Tests
// Unit tests for database operations: find, store, fallback, and path validation

import { describe, test, expect, beforeEach, afterEach } from "bun:test";
import { rm } from "node:fs/promises";
import { ImageCatalogService } from "../../src/services/image-catalog";
import { migrate } from "../../src/db/migrate";
import type { ThemeMood, Genre, Region } from "../../../shared/protocol";

const TEST_DB_PATH = "./test-data/test-image-catalog.db";

describe("ImageCatalogService", () => {
  let service: ImageCatalogService;

  beforeEach(async () => {
    // Clean and recreate test database before each test
    await rm("./test-data", { recursive: true, force: true });

    // Run migrations to create schema
    migrate(TEST_DB_PATH);

    // Create service instance
    service = new ImageCatalogService(TEST_DB_PATH);
  });

  afterEach(async () => {
    // Close database connection
    service.close();

    // Clean up test data
    await rm("./test-data", { recursive: true, force: true });
  });

  describe("constructor", () => {
    test("creates instance with default path", async () => {
      // Initialize database with default path first
      migrate();

      // This test uses the default path, but we clean it up after
      const defaultService = new ImageCatalogService();
      expect(defaultService).toBeDefined();
      defaultService.close();

      // Clean up default database
      await rm("./data", { recursive: true, force: true });
    });

    test("creates instance with custom path", () => {
      expect(service).toBeDefined();
    });

    test("throws error if database schema is invalid", async () => {
      // Create database without schema
      await rm("./test-data/invalid.db", { force: true });
      const { Database } = await import("bun:sqlite");
      const db = new Database("./test-data/invalid.db");
      db.close();

      // Attempting to create service should fail
      expect(() => new ImageCatalogService("./test-data/invalid.db")).toThrow(
        "Database schema invalid"
      );

      // Clean up
      await rm("./test-data/invalid.db", { force: true });
    });
  });

  describe("findImage()", () => {
    test("returns null when no matching image exists", () => {
      const result = service.findImage("calm", "low-fantasy", "forest");
      expect(result).toBeNull();
    });

    test("returns file path when matching image exists", () => {
      const mood: ThemeMood = "tense";
      const genre: Genre = "sci-fi";
      const region: Region = "city";
      const filePath = "./generated/tense-scifi-city-123.jpg";

      // Store an image first
      service.storeImage(mood, genre, region, filePath);

      // Then find it
      const result = service.findImage(mood, genre, region);
      expect(result).toBe(filePath);
    });

    test("returns null for different mood", () => {
      service.storeImage("calm", "low-fantasy", "forest", "./test.jpg");

      const result = service.findImage("tense", "low-fantasy", "forest");
      expect(result).toBeNull();
    });

    test("returns null for different genre", () => {
      service.storeImage("calm", "low-fantasy", "forest", "./test.jpg");

      const result = service.findImage("calm", "sci-fi", "forest");
      expect(result).toBeNull();
    });

    test("returns null for different region", () => {
      service.storeImage("calm", "low-fantasy", "forest", "./test.jpg");

      const result = service.findImage("calm", "low-fantasy", "city");
      expect(result).toBeNull();
    });

    test("returns null and logs warning for invalid path in database", async () => {
      // Directly insert invalid path into database (bypassing validation)
      const { Database } = await import("bun:sqlite");
      const db = new Database(TEST_DB_PATH);

      db.run(
        `INSERT INTO images (id, mood, genre, region, file_path, prompt, created_at)
         VALUES ('test-id', 'calm', 'low-fantasy', 'forest', '../../../etc/passwd', NULL, '2025-12-13T00:00:00Z')`
      );
      db.close();

      // findImage should return null for the invalid path
      const result = service.findImage("calm", "low-fantasy", "forest");
      expect(result).toBeNull();
    });
  });

  describe("storeImage()", () => {
    test("inserts new image record", () => {
      const mood: ThemeMood = "ominous";
      const genre: Genre = "horror";
      const region: Region = "ruins";
      const filePath = "./generated/ominous-horror-ruins.jpg";
      const prompt = "A dark, abandoned ruin under a stormy sky";

      service.storeImage(mood, genre, region, filePath, prompt);

      // Verify it was stored
      const result = service.findImage(mood, genre, region);
      expect(result).toBe(filePath);
    });

    test("stores image without prompt", () => {
      const filePath = "./generated/test.jpg";

      service.storeImage("calm", "modern", "city", filePath);

      const result = service.findImage("calm", "modern", "city");
      expect(result).toBe(filePath);
    });

    test("updates existing record with same mood/genre/region", () => {
      const mood: ThemeMood = "triumphant";
      const genre: Genre = "high-fantasy";
      const region: Region = "castle";

      // Store first image
      service.storeImage(mood, genre, region, "./old-image.jpg", "Old prompt");

      // Store second image with same tags (should update)
      service.storeImage(mood, genre, region, "./new-image.jpg", "New prompt");

      // Should return the new image
      const result = service.findImage(mood, genre, region);
      expect(result).toBe("./new-image.jpg");
    });

    test("stores multiple images with different combinations", () => {
      service.storeImage("calm", "low-fantasy", "forest", "./image1.jpg");
      service.storeImage("tense", "sci-fi", "city", "./image2.jpg");
      service.storeImage(
        "mysterious",
        "steampunk",
        "underground",
        "./image3.jpg"
      );

      expect(service.findImage("calm", "low-fantasy", "forest")).toBe(
        "./image1.jpg"
      );
      expect(service.findImage("tense", "sci-fi", "city")).toBe("./image2.jpg");
      expect(
        service.findImage("mysterious", "steampunk", "underground")
      ).toBe("./image3.jpg");
    });

    test("rejects path with .. sequence", () => {
      const invalidPath = "../../../etc/passwd";

      expect(() =>
        service.storeImage("calm", "modern", "city", invalidPath)
      ).toThrow("Invalid file path");
    });

    test("rejects path with .. in middle", () => {
      const invalidPath = "./images/../../../secrets.txt";

      expect(() =>
        service.storeImage("calm", "modern", "city", invalidPath)
      ).toThrow("Invalid file path");
    });

    test("accepts valid absolute path", () => {
      const validPath = "/var/app/generated/image.jpg";

      service.storeImage("calm", "modern", "city", validPath);

      const result = service.findImage("calm", "modern", "city");
      expect(result).toBe(validPath);
    });

    test("accepts valid relative path", () => {
      const validPath = "./generated/images/test.jpg";

      service.storeImage("calm", "modern", "city", validPath);

      const result = service.findImage("calm", "modern", "city");
      expect(result).toBe(validPath);
    });
  });

  describe("getFallback()", () => {
    test("returns calm fallback path", () => {
      const fallback = service.getFallback("calm");
      expect(fallback).toBe("./assets/backgrounds/calm.jpg");
    });

    test("returns tense fallback path", () => {
      const fallback = service.getFallback("tense");
      expect(fallback).toBe("./assets/backgrounds/tense.jpg");
    });

    test("returns ominous fallback path", () => {
      const fallback = service.getFallback("ominous");
      expect(fallback).toBe("./assets/backgrounds/ominous.jpg");
    });

    test("returns triumphant fallback path", () => {
      const fallback = service.getFallback("triumphant");
      expect(fallback).toBe("./assets/backgrounds/triumphant.jpg");
    });

    test("returns mysterious fallback path", () => {
      const fallback = service.getFallback("mysterious");
      expect(fallback).toBe("./assets/backgrounds/mysterious.jpg");
    });

    test("returns fallback immediately without database query", () => {
      // Close database to ensure fallback doesn't query it
      service.close();

      // Should still work
      const fallback = service.getFallback("calm");
      expect(fallback).toBe("./assets/backgrounds/calm.jpg");

      // Recreate service for cleanup
      service = new ImageCatalogService(TEST_DB_PATH);
    });
  });

  describe("close()", () => {
    test("closes database connection", () => {
      // Should not throw
      expect(() => service.close()).not.toThrow();
    });

    test("can be called multiple times safely", () => {
      service.close();
      expect(() => service.close()).not.toThrow();
    });
  });

  describe("path validation", () => {
    test("allows paths without .. sequence", () => {
      const validPaths = [
        {
          path: "./images/test.jpg",
          mood: "calm" as ThemeMood,
          genre: "modern" as Genre,
          region: "city" as Region,
        },
        {
          path: "/absolute/path/image.png",
          mood: "tense" as ThemeMood,
          genre: "sci-fi" as Genre,
          region: "forest" as Region,
        },
        {
          path: "relative/path/file.jpg",
          mood: "ominous" as ThemeMood,
          genre: "horror" as Genre,
          region: "ruins" as Region,
        },
        {
          path: "./images/sub.dir/test.jpg",
          mood: "mysterious" as ThemeMood,
          genre: "steampunk" as Genre,
          region: "underground" as Region,
        },
      ];

      for (const { path, mood, genre, region } of validPaths) {
        // Should not throw
        service.storeImage(mood, genre, region, path);

        // Verify it was stored
        const result = service.findImage(mood, genre, region);
        expect(result).toBe(path);
      }
    });

    test("rejects all variations of .. traversal", () => {
      const invalidPaths = [
        "../parent/file.jpg",
        "../../grandparent/file.jpg",
        "./images/../../etc/passwd",
        "/absolute/../relative/file.jpg",
      ];

      for (const path of invalidPaths) {
        expect(() =>
          service.storeImage("calm", "modern", "city", path)
        ).toThrow("Invalid file path");
      }
    });
  });

  describe("database constraints", () => {
    test("enforces mood enum constraint", async () => {
      const { Database } = await import("bun:sqlite");
      const db = new Database(TEST_DB_PATH);

      // Attempting to insert invalid mood should fail
      expect(() => {
        db.run(
          `INSERT INTO images (id, mood, genre, region, file_path, created_at)
           VALUES ('test', 'invalid-mood', 'sci-fi', 'city', './test.jpg', '2025-12-13T00:00:00Z')`
        );
      }).toThrow();

      db.close();
    });

    test("enforces genre enum constraint", async () => {
      const { Database } = await import("bun:sqlite");
      const db = new Database(TEST_DB_PATH);

      expect(() => {
        db.run(
          `INSERT INTO images (id, mood, genre, region, file_path, created_at)
           VALUES ('test', 'calm', 'invalid-genre', 'city', './test.jpg', '2025-12-13T00:00:00Z')`
        );
      }).toThrow();

      db.close();
    });

    test("enforces region enum constraint", async () => {
      const { Database } = await import("bun:sqlite");
      const db = new Database(TEST_DB_PATH);

      expect(() => {
        db.run(
          `INSERT INTO images (id, mood, genre, region, file_path, created_at)
           VALUES ('test', 'calm', 'sci-fi', 'invalid-region', './test.jpg', '2025-12-13T00:00:00Z')`
        );
      }).toThrow();

      db.close();
    });
  });
});
