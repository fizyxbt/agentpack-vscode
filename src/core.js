const fs = require("fs");
const path = require("path");
const childProcess = require("child_process");

const scriptPath = path.join(__dirname, "..", "bin", "agentpack.js");

function workspaceRoot(vscodeApi) {
  const folders = vscodeApi.workspace.workspaceFolders || [];
  if (folders.length === 0) {
    throw new Error("Open a workspace folder first.");
  }
  return folders[0].uri.fsPath;
}

function runAgentpack(args, cwd) {
  const result = childProcess.spawnSync(process.execPath, [scriptPath, ...args], {
    cwd,
    encoding: "utf8",
    maxBuffer: 1024 * 1024
  });
  if (result.status !== 0) {
    throw new Error((result.stderr || result.stdout || "agentpack command failed").trim());
  }
  return result.stdout;
}

function routeTask(text) {
  const lowered = text.toLowerCase();
  if (["audit", "review", "verify", "security", "edge case"].some((word) => lowered.includes(word))) {
    return { task: text, agent: "kimi", role: "auditor" };
  }
  if (["plan", "delegate", "orchestrate", "split"].some((word) => lowered.includes(word))) {
    return { task: text, agent: "hermes", role: "orchestrator" };
  }
  if (["architecture", "refactor", "migration", "explain", "docs"].some((word) => lowered.includes(word))) {
    return { task: text, agent: "claude", role: "senior-engineer" };
  }
  if (["large", "monorepo", "summarize", "inventory"].some((word) => lowered.includes(word))) {
    return { task: text, agent: "gemini", role: "large-context-reviewer" };
  }
  return { task: text, agent: "codex", role: "implementer" };
}

function parseTasks(filePath) {
  const body = fs.readFileSync(filePath, "utf8");
  return body
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.startsWith("-") || line.startsWith("*"))
    .map((line) => line.slice(1).trim())
    .filter(Boolean);
}

module.exports = {
  parseTasks,
  routeTask,
  runAgentpack,
  workspaceRoot
};

