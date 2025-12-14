// GM System Prompt Builder
// Constructs the Game Master system prompt from adventure state

import type { AdventureState } from "./types/state";

/**
 * Tool definition for set_theme
 * Allows GM to change visual theme based on narrative mood
 */
export const setThemeTool = {
  name: "set_theme",
  description: `Change the visual theme based on narrative mood.
    Use when story reaches emotional turning points:
    - calm: peaceful, safe moments (restful villages, quiet forests, sanctuary)
    - tense: conflict, danger approaching (combat, pursuit, escalating threats)
    - ominous: dread, foreboding, horror (dark dungeons, cursed locations, supernatural threats)
    - triumphant: victory, achievement, joy (quest completion, celebrations, heroic moments)
    - mysterious: intrigue, secrets, wonder (ancient ruins, magical discoveries, puzzles)`,
  input_schema: {
    type: "object",
    properties: {
      mood: {
        type: "string",
        enum: ["calm", "tense", "ominous", "triumphant", "mysterious"],
        description: "The narrative mood to apply to the visual theme"
      },
      force_generate: {
        type: "boolean",
        description: "Force new image generation even if cached exists (optional, defaults to false)"
      }
    },
    required: ["mood"]
  }
} as const;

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

THEME CONTROL:
You have access to a set_theme tool to change the visual atmosphere. Use it when the narrative reaches emotional turning points:
- calm: Peaceful, safe moments (restful villages, quiet forests, sanctuary)
- tense: Conflict, danger approaching (combat, pursuit, escalating threats)
- ominous: Dread, foreboding, horror (dark dungeons, cursed locations, supernatural threats)
- triumphant: Victory, achievement, joy (quest completion, celebrations, heroic moments)
- mysterious: Intrigue, secrets, wonder (ancient ruins, magical discoveries, puzzles)

Call set_theme when the story mood shifts significantly, not on every response.
Example: set_theme(mood="ominous") when entering a haunted crypt.`;
}
