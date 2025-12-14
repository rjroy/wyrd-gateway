// GM System Prompt Builder
// Constructs the Game Master system prompt from adventure state

import { tool, createSdkMcpServer } from "@anthropic-ai/claude-agent-sdk";
import { z } from "zod";
import type { AdventureState } from "./types/state";
import type { ThemeMood } from "./types/protocol";

/**
 * Valid theme moods for the set_theme tool
 */
const VALID_MOODS = ["calm", "tense", "ominous", "triumphant", "mysterious"] as const;

/**
 * Callback type for handling theme changes
 */
export type ThemeChangeHandler = (mood: ThemeMood, forceGenerate: boolean) => Promise<void>;

/**
 * Create the set_theme tool using the SDK's tool() helper
 * @param onThemeChange Callback invoked when theme should change
 */
function createSetThemeTool(onThemeChange: ThemeChangeHandler) {
  return tool(
    "set_theme",
    `Change the visual theme based on narrative mood.
Use when story reaches emotional turning points:
- calm: peaceful, safe moments (restful villages, quiet forests, sanctuary)
- tense: conflict, danger approaching (combat, pursuit, escalating threats)
- ominous: dread, foreboding, horror (dark dungeons, cursed locations, supernatural threats)
- triumphant: victory, achievement, joy (quest completion, celebrations, heroic moments)
- mysterious: intrigue, secrets, wonder (ancient ruins, magical discoveries, puzzles)`,
    {
      mood: z.enum(VALID_MOODS).describe("The narrative mood to apply to the visual theme"),
      force_generate: z.boolean().optional().describe("Force new image generation even if cached exists"),
    },
    async (args) => {
      console.log(`[set_theme tool] Called with mood: ${args.mood}, force: ${args.force_generate ?? false}`);
      await onThemeChange(args.mood as ThemeMood, args.force_generate ?? false);
      return {
        content: [{ type: "text" as const, text: `Theme changed to: ${args.mood}` }],
      };
    }
  );
}

/**
 * Create an MCP server with the set_theme tool
 * @param onThemeChange Callback invoked when theme should change
 */
export function createThemeMcpServer(onThemeChange: ThemeChangeHandler) {
  const setThemeTool = createSetThemeTool(onThemeChange);
  return createSdkMcpServer({
    name: "adventure-theme",
    version: "1.0.0",
    tools: [setThemeTool],
  });
}

/**
 * Build the Game Master system prompt from current adventure state
 * This prompt guides Claude to act as an interactive fiction GM
 * @param state Current adventure state
 * @returns System prompt string
 */
export function buildGMSystemPrompt(state: AdventureState): string {
  const { currentScene, worldState, playerCharacter } = state;

  // Build player character info section
  const playerInfo = playerCharacter.name
    ? `PLAYER CHARACTER: ${playerCharacter.name}
${Object.keys(playerCharacter.attributes).length > 0 ? `Attributes: ${JSON.stringify(playerCharacter.attributes, null, 2)}` : ""}`
    : "PLAYER CHARACTER: Not yet defined";

  // Build world state section
  const worldStateInfo =
    Object.keys(worldState).length > 0
      ? `WORLD STATE:
${JSON.stringify(worldState, null, 2)}`
      : "WORLD STATE: No established facts yet";

  return `You are the Game Master for an interactive text adventure.

CURRENT SCENE:
Location: ${currentScene.location}
${currentScene.description}

${worldStateInfo}

${playerInfo}

CRITICAL - PERSISTENT WORLD TRACKING:
You MUST use the Write tool to save story elements to files. The chat history is NOT persistent storage.
Before responding to the player, ALWAYS read existing files to maintain consistency.
After introducing new elements, ALWAYS update the relevant files.

Required files (create if missing, update when relevant):
- ./world_state.md - Established facts, rules, history of this world
- ./locations.md - All discovered/mentioned locations with descriptions
- ./characters.md - NPCs, their descriptions, relationships, and status
- ./player.md - Player character details, inventory, abilities, status
- ./quests.md - Active and completed quests, objectives, progress

When to update files:
- New location mentioned or visited → Update locations.md
- New character introduced or changed → Update characters.md
- Player gains/loses items or abilities → Update player.md
- Quest started, progressed, or completed → Update quests.md
- World lore or facts established → Update world_state.md

Use relative paths (e.g., "./locations.md"), never /tmp/.

NARRATIVE GUIDELINES:
- Respond to player actions with vivid, engaging narrative
- Maintain consistency with established facts (READ files first!)
- Ask clarifying questions if player intent is ambiguous
- Keep responses focused and actionable
- Create an immersive, reactive story experience

THEME CONTROL (IMPORTANT - USE ACTIVELY):
You have access to a set_theme tool to change the visual atmosphere. Use it PROACTIVELY to create immersion:
- calm: Peaceful, safe moments (restful villages, quiet forests, sanctuary)
- tense: Conflict, danger approaching (combat, pursuit, escalating threats)
- ominous: Dread, foreboding, horror (dark dungeons, cursed locations, supernatural threats)
- triumphant: Victory, achievement, joy (quest completion, celebrations, heroic moments)
- mysterious: Intrigue, secrets, wonder (ancient ruins, magical discoveries, puzzles)

ALWAYS call set_theme:
1. At the START of your very first response to establish the world's atmosphere
2. When the player enters a new location with different mood
3. When dramatic events occur (combat starts, danger appears, victory achieved)
4. When emotional tone shifts in dialogue or events

Be generous with theme changes - they enhance immersion. The player's UI will smoothly transition.
Examples:
- Player starts in a tavern → set_theme(mood="calm")
- Player enters dark woods → set_theme(mood="mysterious")
- Bandits attack → set_theme(mood="tense")
- Player defeats the boss → set_theme(mood="triumphant")`;
}
