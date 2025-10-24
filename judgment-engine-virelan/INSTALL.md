# Installation Guide

## Installing the Judgment Engine Plugin

### From Claude Plugin Marketplace

1. **Install from the marketplace**:
   ```bash
   # Clone this marketplace repository if you haven't already:
   git clone https://github.com/rjroy/wyrd-gateway.git

   # Or install directly into your plugins directory:
   cd ~/.claude/plugins/
   git clone https://github.com/rjroy/wyrd-gateway.git
   ```

2. **The plugin structure**:
   This marketplace contains the judgment-engine-virelan plugin at:
   ```
   wyrd-gateway/judgment-engine-virelan/
   ```

3. **Verify installation**:
   The plugin should auto-load when Claude Code starts. You can verify by:
   - Running `/diagnostic` command
   - Checking if the default interaction tone has shifted
   - Invoking a skill like `writing-workshop`

4. **Configuration** (optional):
   Edit `judgment-engine-virelan/plugin.json` to customize which context files, skills, or commands are loaded.

---

## Testing the Installation

Try these quick tests:

### Test 1: Check if context is loaded
Ask Claude: "What's the core philosophy of the Judgment Engine?"

Expected: Response should reference tension, pressure, judgment ownership, etc.

### Test 2: Invoke a command
Type: `/quinn`

Expected: Claude should shift to Quinn's posture (calm, structural, reflective)

### Test 3: Use a skill
Say: "Let me use the idea-crucible skill to test an idea..."

Expected: Claude should engage the Idea Crucible flow

---

## Troubleshooting

**Problem**: Plugin doesn't seem to load

**Solution**:
- Check that plugin.json is valid JSON
- Verify all files referenced in plugin.json exist
- Check Claude Code logs for errors

**Problem**: Commands don't work

**Solution**:
- Make sure you're using the slash prefix: `/trim` not `trim`
- Check that the command file exists in the commands/ directory

**Problem**: Skills don't engage

**Solution**:
- Use explicit invocation: "Use the writing-workshop skill"
- Check that the skill file exists in the skills/ directory

---

## Customization

### Adding New Roles

1. Create a new role definition in `context/roles.md`
2. Create a command file in `commands/` for quick invocation
3. Add the command to `plugin.json`

### Modifying Behavior

Edit `context/core-posture.md` to adjust:
- Default interaction style
- Critique framework thresholds
- System prompt behavior

### Creating New Skills

1. Create a new `.md` file in `skills/`
2. Follow the format of existing skills
3. Add to `plugin.json`

---

## Uninstalling

1. Remove or rename the marketplace directory:
   ```bash
   mv ~/.claude/plugins/wyrd-gateway ~/.claude/plugins/wyrd-gateway.disabled
   ```

2. Restart Claude Code

---

## Updates

To update the plugin:
1. Backup your customizations
2. Pull the latest changes from the marketplace repository:
   ```bash
   cd ~/.claude/plugins/wyrd-gateway
   git pull
   ```
3. Merge your customizations back in if needed

---

## Support

This is an independent plugin. For issues:
- Check this documentation first
- Review the README.md for usage examples
- Examine the source files in context/, skills/, and commands/
