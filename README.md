# agentpack-vscode

`agentpack-vscode` is a dependency-free VS Code-compatible extension for local AI coding-agent workflows. It adds command-palette actions for preflight, context budget and task routing so VS Code and Cursor users can run Agentpack workflows without leaving the editor.

The extension is local-only. It does not call APIs, start agents or collect data.

## Commands

- `Agentpack: Preflight Workspace`
- `Agentpack: Context Budget`
- `Agentpack: Route Task File`

## Install

Clone the repository and load it in VS Code extension development mode:

```sh
code agentpack-vscode
```

Then press `F5` to launch an Extension Development Host.

Cursor users can install a packaged VSIX manually after building one locally.

## Privacy

`agentpack-vscode` runs locally. It does not collect user data, read browser profiles, access cloud accounts or inspect directories outside the current workspace or selected task file.

## Security

The extension reports local metadata and file size estimates. It does not include source file contents in generated reports. Do not put secrets, customer data, private screenshots or credentials in task descriptions or context files.

## No telemetry

`agentpack-vscode` has no telemetry, analytics, tracking, crash reporting or usage reporting.

## Local-only behavior

`agentpack-vscode` makes no network requests and sends no repository content anywhere. Commands run the bundled local script with the selected workspace or file.

## What files are generated

The bundled script can generate output only when the user runs an intended command that writes a report. Current command-palette actions show output in an editor document and do not write reports by default.

No `.env` file is generated. No build folder, cache folder, log folder, dependency folder or analytics file is generated.

## Safe usage before running in a real repo

Run commands on a clean working tree when possible. Review output for sensitive path names before sharing it with any agent. The extension does not overwrite files through its default commands.

## Development

```sh
npm test
```

