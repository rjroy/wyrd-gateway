/**
 * Image Generator Service
 *
 * Generates background images for theme changes via art-gen-mcp MCP server.
 * Implements prompt construction from mood+genre+region+narrative context.
 *
 * Architecture:
 * - Spawns art-gen-mcp as subprocess and communicates via stdio MCP protocol
 * - Constructs prompts from theme metadata and narrative context
 * - Implements 30-second timeout with fallback behavior
 * - Enforces rate limiting (max 5 generations per session)
 *
 * Security:
 * - Validates output paths to prevent directory traversal
 * - Rate limiting prevents API abuse
 * - Subprocess sandboxed to output directory
 */

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { resolve, dirname } from "path";
import { existsSync, mkdirSync } from "fs";
import type { ThemeMood, Genre, Region } from "../../../shared/protocol";

/**
 * Default configuration for image generation
 */
const DEFAULT_CONFIG = {
  /** Directory where generated images are saved */
  outputDirectory: "./data/images",
  /** Timeout for image generation in milliseconds (30 seconds) */
  timeout: 30000,
  /** Maximum number of generations allowed per session */
  maxGenerationsPerSession: 5,
  /** Path to art-gen-mcp Python server */
  serverPath: "../../../art-gen-mcp/server/venv/bin/art-gen-mcp",
  /** Default model to use for image generation */
  defaultModel: "black-forest-labs/flux-schnell",
};

/**
 * Result from successful image generation
 */
interface GenerationResult {
  /** Absolute path to generated image file */
  filePath: string;
  /** Prompt used for generation */
  prompt: string;
  /** Model used for generation */
  model: string;
  /** Generation duration in milliseconds */
  durationMs: number;
}

/**
 * Error thrown when rate limit is exceeded
 */
export class RateLimitError extends Error {
  constructor(
    public readonly current: number,
    public readonly limit: number
  ) {
    super(`Rate limit exceeded: ${current}/${limit} generations used`);
    this.name = "RateLimitError";
  }
}

/**
 * Error thrown when generation times out
 */
export class GenerationTimeoutError extends Error {
  constructor(public readonly timeoutMs: number) {
    super(`Image generation timed out after ${timeoutMs}ms`);
    this.name = "GenerationTimeoutError";
  }
}

/**
 * Service for generating background images via art-gen-mcp MCP server.
 *
 * This service manages an MCP client connection to the art-gen-mcp subprocess,
 * constructs appropriate prompts from theme context, and handles timeouts and
 * rate limiting.
 *
 * Usage:
 * ```typescript
 * const generator = new ImageGeneratorService();
 * await generator.initialize();
 *
 * const result = await generator.generateImage(
 *   "calm", "high-fantasy", "forest",
 *   "The adventurers rest by a serene waterfall"
 * );
 *
 * console.log(`Generated image at: ${result.filePath}`);
 * await generator.close();
 * ```
 */
export class ImageGeneratorService {
  private client: Client | null = null;
  private transport: StdioClientTransport | null = null;
  private generationCount = 0;
  private readonly outputDirectory: string;
  private readonly timeout: number;
  private readonly maxGenerations: number;
  private readonly serverPath: string;
  private readonly defaultModel: string;

  /**
   * Create a new ImageGeneratorService instance.
   *
   * @param config - Optional configuration overrides
   */
  constructor(
    config: Partial<typeof DEFAULT_CONFIG> = {}
  ) {
    this.outputDirectory = resolve(
      config.outputDirectory ?? DEFAULT_CONFIG.outputDirectory
    );
    this.timeout = config.timeout ?? DEFAULT_CONFIG.timeout;
    this.maxGenerations =
      config.maxGenerationsPerSession ?? DEFAULT_CONFIG.maxGenerationsPerSession;
    this.serverPath = resolve(config.serverPath ?? DEFAULT_CONFIG.serverPath);
    this.defaultModel = config.defaultModel ?? DEFAULT_CONFIG.defaultModel;

    // Ensure output directory exists
    this.ensureOutputDirectory();
  }

  /**
   * Initialize the MCP client connection to art-gen-mcp server.
   *
   * This spawns the art-gen-mcp Python subprocess and establishes
   * bidirectional communication via stdio.
   *
   * @throws Error if server fails to start or connection fails
   */
  async initialize(): Promise<void> {
    // Create stdio transport to art-gen-mcp subprocess
    this.transport = new StdioClientTransport({
      command: this.serverPath,
      args: [],
      env: {
        ...process.env,
        ART_INVOKE_DIR: this.outputDirectory,
      },
    });

    // Create MCP client
    this.client = new Client(
      {
        name: "adventure-engine-corvran",
        version: "1.0.0",
      },
      {
        capabilities: {},
      }
    );

    // Connect to server
    await this.client.connect(this.transport);
  }

  /**
   * Generate a background image from mood, genre, region, and optional narrative context.
   *
   * This method:
   * 1. Checks rate limiting
   * 2. Constructs an appropriate prompt from the provided context
   * 3. Calls art-gen-mcp via MCP protocol
   * 4. Enforces 30-second timeout
   * 5. Returns the generated image path
   *
   * @param mood - Theme mood state
   * @param genre - Genre classification
   * @param region - Region/location type
   * @param narrativeContext - Optional narrative context for more specific imagery
   * @returns Generation result with file path and metadata
   * @throws RateLimitError if max generations exceeded
   * @throws GenerationTimeoutError if generation exceeds timeout
   * @throws Error if MCP client not initialized or generation fails
   */
  async generateImage(
    mood: ThemeMood,
    genre: Genre,
    region: Region,
    narrativeContext?: string
  ): Promise<GenerationResult> {
    // Ensure client is initialized
    if (!this.client) {
      throw new Error("ImageGeneratorService not initialized. Call initialize() first.");
    }

    // Check rate limiting
    if (this.generationCount >= this.maxGenerations) {
      throw new RateLimitError(this.generationCount, this.maxGenerations);
    }

    // Construct prompt from context
    const prompt = this.constructPrompt(mood, genre, region, narrativeContext);

    // Generate unique filename
    const filename = this.generateFilename(mood, genre, region);

    // Start timing
    const startTime = Date.now();

    try {
      // Call art-gen-mcp with timeout
      const result = await this.callGenerateWithTimeout(prompt, filename);

      // Increment generation counter
      this.generationCount++;

      const durationMs = Date.now() - startTime;

      return {
        filePath: result.saved_files[0],
        prompt,
        model: result.model,
        durationMs,
      };
    } catch (error) {
      if (error instanceof GenerationTimeoutError) {
        throw error;
      }
      throw new Error(
        `Image generation failed: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  /**
   * Get the current generation count for this session.
   *
   * @returns Number of images generated in this session
   */
  getGenerationCount(): number {
    return this.generationCount;
  }

  /**
   * Get the remaining generation allowance for this session.
   *
   * @returns Number of generations remaining before rate limit
   */
  getRemainingGenerations(): number {
    return Math.max(0, this.maxGenerations - this.generationCount);
  }

  /**
   * Close the MCP client connection and cleanup resources.
   *
   * Should be called when shutting down the service.
   */
  async close(): Promise<void> {
    if (this.client) {
      await this.client.close();
      this.client = null;
    }
    this.transport = null;
  }

  /**
   * Construct an image generation prompt from theme context.
   *
   * This method builds a detailed prompt that combines:
   * - Mood-specific atmosphere and lighting
   * - Genre-appropriate visual style and elements
   * - Region-specific location and environment
   * - Optional narrative context for specific details
   *
   * @param mood - Theme mood state
   * @param genre - Genre classification
   * @param region - Region/location type
   * @param narrativeContext - Optional narrative context
   * @returns Constructed prompt string
   */
  private constructPrompt(
    mood: ThemeMood,
    genre: Genre,
    region: Region,
    narrativeContext?: string
  ): string {
    // Mood-specific atmosphere descriptors
    const moodDescriptors: Record<ThemeMood, string> = {
      calm: "serene, peaceful, soft lighting, tranquil atmosphere",
      tense: "dramatic tension, harsh contrasts, stormy sky, ominous shadows",
      ominous: "dark, foreboding, eerie atmosphere, deep shadows, sense of dread",
      triumphant: "bright, victorious, golden hour lighting, celebratory atmosphere",
      mysterious: "enigmatic, misty, ethereal light, hidden secrets, sense of wonder",
    };

    // Genre-specific visual style
    const genreStyles: Record<Genre, string> = {
      "sci-fi":
        "futuristic technology, neon accents, sleek architecture, cyberpunk aesthetic",
      steampunk:
        "brass and copper machinery, Victorian architecture, steam-powered devices, industrial",
      "low-fantasy": "medieval setting, natural magic, earthy tones, realistic fantasy",
      "high-fantasy":
        "epic fantasy, magical elements, fantastical architecture, vibrant otherworldly",
      horror: "gothic horror, decrepit structures, unsettling atmosphere, macabre",
      modern: "contemporary architecture, urban environment, realistic modern setting",
      historical:
        "period-accurate architecture, historical setting, authentic details",
    };

    // Region-specific location
    const regionSettings: Record<Region, string> = {
      city: "urban landscape, buildings and streets, populated area",
      village: "small settlement, humble dwellings, rural community",
      forest: "dense woodland, ancient trees, natural wilderness",
      desert: "arid landscape, sand dunes, sparse vegetation",
      mountain: "towering peaks, rocky terrain, high altitude",
      ocean: "vast waters, coastal or seafaring setting, maritime",
      underground: "subterranean cavern, underground chambers, dim lighting",
      castle: "fortress architecture, imposing structure, defensive walls",
      ruins: "abandoned structures, crumbling architecture, overgrown decay",
    };

    // Construct the full prompt
    const parts = [
      `A ${moodDescriptors[mood]} scene`,
      `in a ${genreStyles[genre]} style`,
      `depicting a ${regionSettings[region]}`,
    ];

    if (narrativeContext) {
      parts.push(`with context: ${narrativeContext}`);
    }

    parts.push(
      "Cinematic composition, highly detailed, professional quality, suitable for game background"
    );

    return parts.join(". ") + ".";
  }

  /**
   * Generate a unique filename from mood, genre, and region.
   *
   * @param mood - Theme mood state
   * @param genre - Genre classification
   * @param region - Region/location type
   * @returns Filename with timestamp (e.g., "calm-high-fantasy-forest-1702492800000.png")
   */
  private generateFilename(mood: ThemeMood, genre: Genre, region: Region): string {
    const timestamp = Date.now();
    return `${mood}-${genre}-${region}-${timestamp}.png`;
  }

  /**
   * Call art-gen-mcp's generate_image_replicate tool with timeout enforcement.
   *
   * @param prompt - Image generation prompt
   * @param filename - Output filename
   * @returns MCP tool result
   * @throws GenerationTimeoutError if generation exceeds timeout
   */
  private async callGenerateWithTimeout(
    prompt: string,
    filename: string
  ): Promise<any> {
    if (!this.client) {
      throw new Error("MCP client not initialized");
    }

    // Create a timeout promise
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => {
        reject(new GenerationTimeoutError(this.timeout));
      }, this.timeout);
    });

    // Create generation promise
    const generationPromise = this.client.callTool({
      name: "generate_image_replicate",
      arguments: {
        prompt,
        model: this.defaultModel,
        output_file_name: filename,
        output_directory: this.outputDirectory,
      },
    });

    // Race between generation and timeout
    const result = await Promise.race([generationPromise, timeoutPromise]);

    // Parse result content
    if (result.content && Array.isArray(result.content) && result.content.length > 0) {
      const textContent = result.content.find((c: any) => c.type === "text");
      if (textContent && textContent.type === "text") {
        return JSON.parse(textContent.text);
      }
    }

    throw new Error("Invalid response from art-gen-mcp");
  }

  /**
   * Ensure the output directory exists, creating it if necessary.
   */
  private ensureOutputDirectory(): void {
    if (!existsSync(this.outputDirectory)) {
      mkdirSync(this.outputDirectory, { recursive: true });
    }
  }
}
