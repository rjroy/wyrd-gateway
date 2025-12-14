-- Image Catalog Schema for Dynamic Theming System
-- Stores mood/genre/region-tagged background images

CREATE TABLE IF NOT EXISTS images (
  -- Unique identifier for each image
  id TEXT PRIMARY KEY,

  -- Theme categorization fields
  mood TEXT NOT NULL CHECK(mood IN ('calm', 'tense', 'ominous', 'triumphant', 'mysterious')),
  genre TEXT NOT NULL CHECK(genre IN ('sci-fi', 'steampunk', 'low-fantasy', 'high-fantasy', 'horror', 'modern', 'historical')),
  region TEXT NOT NULL CHECK(region IN ('city', 'village', 'forest', 'desert', 'mountain', 'ocean', 'underground', 'castle', 'ruins')),

  -- Image storage and metadata
  file_path TEXT NOT NULL,
  prompt TEXT,
  created_at TEXT NOT NULL,

  -- Enforce one image per mood/genre/region combination
  UNIQUE(mood, genre, region)
);

-- Index for efficient lookup by mood/genre/region combination
CREATE INDEX IF NOT EXISTS idx_mood_genre_region ON images(mood, genre, region);

-- Index for cleanup queries by creation date
CREATE INDEX IF NOT EXISTS idx_created_at ON images(created_at);
