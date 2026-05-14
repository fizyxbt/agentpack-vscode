const vscode = require("vscode");
const path = require("path");
const core = require("./core");

function activate(context) {
  context.subscriptions.push(
    vscode.commands.registerCommand("agentpack.preflight", async () => {
      await showOutput("Agentpack Preflight", core.runAgentpack(["preflight", core.workspaceRoot(vscode)], core.workspaceRoot(vscode)));
    }),
    vscode.commands.registerCommand("agentpack.budget", async () => {
      await showOutput("Agentpack Budget", core.runAgentpack(["budget", core.workspaceRoot(vscode)], core.workspaceRoot(vscode)));
    }),
    vscode.commands.registerCommand("agentpack.route", async (uri) => {
      const selected = uri && uri.fsPath ? uri.fsPath : await pickTaskFile();
      if (!selected) {
        return;
      }
      await showOutput("Agentpack Routes", core.runAgentpack(["route", selected], path.dirname(selected)));
    })
  );
}

function deactivate() {}

async function pickTaskFile() {
  const picked = await vscode.window.showOpenDialog({
    canSelectFiles: true,
    canSelectFolders: false,
    canSelectMany: false,
    filters: { Markdown: ["md"] },
    title: "Select a Markdown task file"
  });
  return picked && picked[0] ? picked[0].fsPath : undefined;
}

async function showOutput(title, text) {
  const document = await vscode.workspace.openTextDocument({
    content: text,
    language: "markdown"
  });
  await vscode.window.showTextDocument(document, { preview: false });
  vscode.window.showInformationMessage(`${title} complete`);
}

module.exports = {
  activate,
  deactivate
};

