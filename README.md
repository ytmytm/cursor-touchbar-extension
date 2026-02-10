# Cursor Touch Bar Extension

Context-aware Touch Bar buttons for **Cursor** (VS Code fork) on macOS. Buttons change by focus:

- **Editor focus**: Chat (add to chat), Generate, Voice input, Command Palette
- **Terminal focus**: Chat, Generate, New terminal (+ Term), Command Palette
- **Composer (chat) focus**: Mode, Model, + (new agent), Voice input (microphone), Prev / Next (agent tabs, with speech-bubble icon), Command Palette
- **Always visible**: Command Palette (⌘ Cmds)

Not published to the marketplace; build and install locally.

## Requirements

- macOS with Touch Bar (MacBook Pro)
- Cursor editor
- Node.js and npm (for building)

## Build

**Prerequisites (Homebrew)** – if you don’t have Node.js/npm or vsce yet:

```bash
brew install node          # installs Node.js and npm
npm install -g @vscode/vsce   # VS Code Extension Manager (for packaging .vsix)
```

**Compile the extension:**

```bash
cd /path/to/cursor-touchbar-extension
npm install
npm run compile
```

This compiles TypeScript to `dist/extension.js`.

**One-shot build + install (for testing)** – requires `vsce` and `cursor` on PATH:

```bash
./build-and-install.sh
```

## Install in Cursor (local only)

**Option A – Copy extension folder**

1. Build the extension (see above).
2. Copy the entire project folder (including `dist/` and `package.json`) into Cursor’s extensions directory:
   - **Workspace (this repo):** `./.cursor/extensions/` – Cursor also loads extensions from the current workspace. From the extension project root:
     ```bash
     mkdir -p .cursor/extensions/cursor-touchbar-0.1.0 && rsync -a --exclude='.cursor' --exclude='node_modules' --exclude='.git' . .cursor/extensions/cursor-touchbar-0.1.0/
     ```
   - **User directory:** `~/.cursor/extensions/`
   - Or: `~/Library/Application Support/Cursor/User/extensions/`
   - Confirm by checking where Cursor installs other extensions.
3. Name the folder so Cursor treats it as one extension, e.g. `cursor-touchbar-0.1.0`.
4. Reload Cursor (or restart).

**Option B – Install from VSIX**

1. Build the package: `npm install -g @vscode/vsce && vsce package` (from the extension folder), or [download the latest `.vsix` from Releases](https://github.com/ytmytm/cursor-touchbar-extension/releases).
2. Install: `cursor --install-extension ./cursor-touchbar-0.1.0.vsix` (adjust the filename to match the built or downloaded `.vsix`).
3. Reload Cursor.

## Where default command IDs come from

Defaults are taken from **`default-keybindings.json`** in this repo (Cursor’s default keyboard shortcuts, exported from **Preferences → Open Default Keyboard Shortcuts (JSON)**):

| Touch Bar action   | Shortcut  | Default command ID                         |
|--------------------|-----------|--------------------------------------------|
| Chat (add to chat) | Cmd+L     | `aichat.newchataction`                      |
| Generate (editor)  | Cmd+K     | `aipopup.action.modal.generate`             |
| Generate (terminal)| Cmd+K     | `cursorai.action.generateInTerminal`        |
| New terminal       | Ctrl+Shift+` | `workbench.action.terminal.new` (fixed)  |
| Mode (Plan/Agent/…) | Cmd+.    | `composer.openModeMenu`                     |
| Model              | Cmd+/     | `composer.openModelToggle`                  |
| New Agent (+)      | Cmd+N     | `composer.createNewComposerTab`             |
| Voice input        | Shift+Cmd+Space | `composer.toggleVoiceDictation`          |
| Prev / Next agent  | Cmd+[ / ]| `composer.previousChatTab` / `composer.nextChatTab` |
| Command Palette    | Shift+Cmd+P | `workbench.action.showCommands` (fixed)   |

To refresh defaults after a Cursor update, export default keybindings again and search that file for the keys above.

## Configure Cursor command IDs

Cursor does not document all internal command IDs. If a Touch Bar button does nothing or runs the wrong action:

1. In Cursor, open **Keyboard Shortcuts** (Cmd+K, then Cmd+S).
2. Search for the action (e.g. “Add to chat”, “Generate”, “Cycle agent mode”, “Switch model”, “New chat”).
3. Note the **command ID** from the shortcut entry.
4. In Cursor **Settings** (JSON), set overrides under `cursorTouchbar.commands`:

```json
{
  "cursorTouchbar.commands.addToChat": "aichat.newchataction",
  "cursorTouchbar.commands.generate": "aipopup.action.modal.generate",
  "cursorTouchbar.commands.generateTerminal": "cursorai.action.generateInTerminal",
  "cursorTouchbar.commands.switchMode": "composer.openModeMenu",
  "cursorTouchbar.commands.switchModel": "composer.openModelToggle",
  "cursorTouchbar.commands.newAgent": "composer.createNewComposerTab",
  "cursorTouchbar.commands.nextAgent": "composer.nextChatTab",
  "cursorTouchbar.commands.previousAgent": "composer.previousChatTab",
  "cursorTouchbar.commands.voiceInput": "composer.toggleVoiceDictation"
}
```

These are the extension’s defaults (from Cursor’s keybindings). Override only the keys whose actions differ in your setup. If a command is missing or wrong, the Touch Bar button still opens the Command Palette so you can run the action manually.

## Composer (chat) and Touch Bar "when" clauses

In Cursor, the chat window is called **Composer**. The Agent Touch Bar buttons (Mode, Model, +, Prev, Next) are shown when any of these contexts is true:

- `composerFocused` – Composer has focus
- `agentsPaneFocused` – Agents pane has focus
- `activeEditor == 'workbench.editor.composer'` – active editor is the Composer
- `focusedView =~ /^workbench.panel.aichat.view/` – focused view is the AI chat panel
- `inChatInput` – focus is in the chat input field
- `composerIsVisible` – Composer is visible

These are set in `package.json` under `contributes.menus.touchBar`. Group names use numeric prefixes (`cursor-1-editor`, `cursor-2-terminal`, `cursor-3-agent`, `cursor-4-palette`) to try to control display order; Prev/Next use `cursor-3-agent-a-prev` and `cursor-3-agent-b-next` so Prev appears before Next when groups are sorted. If buttons don't appear in Composer after a Cursor update, inspect context (**Developer: Inspect Context Keys**, then click in Composer and check the console) and adjust the `when` clauses.

## Hide default Touch Bar buttons

To free space for this extension, in Cursor’s `settings.json` you can ignore default debug Touch Bar actions. To open it: **Command Palette** (Cmd+Shift+P) → **Preferences: Open User Settings (JSON)**. File location: `~/Library/Application Support/Cursor/User/settings.json` (macOS).

```json
{
  "keyboard.touchbar.ignored": [
    "workbench.action.debug.start",
    "workbench.action.debug.run",
    "workbench.action.debug.pause",
    "workbench.action.debug.stepOut",
    "workbench.action.debug.stepInto",
    "workbench.action.debug.stepOver",
    "workbench.action.debug.stop",
    "workbench.action.debug.restart"
  ]
}
```

## License

Use locally as needed; not published.
