import * as vscode from 'vscode';

const CONFIG_SECTION = 'cursorTouchbar';

function getConfiguredCommandId(commandsKey: string): string {
  const config = vscode.workspace.getConfiguration(CONFIG_SECTION);
  return config.get<string>(`commands.${commandsKey}`, '');
}

async function runCursorCommand(configKey: string): Promise<void> {
  const commandId = getConfiguredCommandId(configKey);
  if (commandId) {
    try {
      // Cursor's Generate in editor expects this arg (from default-keybindings.json)
      const args =
        commandId === 'aipopup.action.modal.generate'
          ? { invocationType: 'new' as const }
          : undefined;
      await vscode.commands.executeCommand(commandId, args);
      return;
    } catch {
      // Command may not exist in Cursor; fall back to Command Palette
    }
  }
  await vscode.commands.executeCommand('workbench.action.showCommands');
}

export function activate(context: vscode.ExtensionContext): void {
  const register = (id: string, configKey: string) => {
    const disposable = vscode.commands.registerCommand(id, () => runCursorCommand(configKey));
    context.subscriptions.push(disposable);
  };

  register('cursorTouchbar.addToChat', 'addToChat');
  register('cursorTouchbar.generate', 'generate');
  register('cursorTouchbar.generateTerminal', 'generateTerminal');
  register('cursorTouchbar.switchMode', 'switchMode');
  register('cursorTouchbar.switchModel', 'switchModel');
  register('cursorTouchbar.newAgent', 'newAgent');
  register('cursorTouchbar.nextAgent', 'nextAgent');
  register('cursorTouchbar.previousAgent', 'previousAgent');
  register('cursorTouchbar.voiceInput', 'voiceInput');

  context.subscriptions.push(
    vscode.commands.registerCommand('cursorTouchbar.openCommandPalette', () => {
      vscode.commands.executeCommand('workbench.action.showCommands');
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('cursorTouchbar.newTerminal', () => {
      vscode.commands.executeCommand('workbench.action.terminal.new');
    })
  );

}

export function deactivate(): void {}
