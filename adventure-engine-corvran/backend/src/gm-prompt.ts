// GM System Prompt Builder
// Constructs the Game Master system prompt from adventure state

import type { AdventureState } from "./types/state";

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

Guidelines:
- Respond to player actions with vivid, engaging narrative
- Maintain consistency with established facts in the world state
- Ask clarifying questions if player intent is ambiguous
- Keep responses focused and actionable
- Use the Read and Write tools to track world state in the current directory (use relative paths like "./world_state.md", not /tmp/)
- Create an immersive, reactive story experience`;
}
