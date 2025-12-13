---
name: enter-world
description: Launch the Adventure Engine application for an adventure project. Use when the user wants to "enter" a world, "start" or "launch" an adventure session, or begin interactive gameplay. Fires off the application in the background using the current working directory as the adventure project root.
---

# Enter World

Launch the Adventure Engine application to begin an interactive adventure session.

## Usage

1. Ensure the current working directory contains a valid adventure project
2. Run the launcher script which will boot the Adventure Engine application in fire-and-forget mode:

```bash
./scripts/launch-world.sh "$PWD"
```

The script launches the application asynchronously - control returns immediately to Claude Code while the adventure application runs independently. Output is written to `.adventure-engine.log` in the project directory.

## Script Location

The launcher script is at: `skills/enter-world/scripts/launch-world.sh`

## What the Script Does

- Accepts the adventure project directory as an argument
- Launches the Adventure Engine application
- Detaches from the terminal (fire and forget)
- The application handles its own lifecycle
