#!/usr/bin/env node
const fs = require("fs");
const path = require("path");
const childProcess = require("child_process");
const core = require("../src/core");

const contextNames = new Set(["AGENTS.md", "CLAUDE.md", "GEMINI.md", "KIMI.md", ".hermes.md", "README.md", "SKILL.md"]);
const ignoredDirs = new Set([".git", "node_modules", "dist", "build", "coverage", "logs"]);
const safetyFiles = [".gitignore", "LICENSE", "SECURITY.md", "README.md"];
const secretRisk = [".env", ".env.local", ".env.production", "id_rsa", "id_ed25519"];

function main(argv) {
  const [command, target] = argv;
  if (command === "preflight") {
    process.stdout.write(preflight(path.resolve(target || ".")));
    return 0;
  }
  if (command === "budget") {
    process.stdout.write(budget(path.resolve(target || ".")));
    return 0;
  }
  if (command === "route") {
    process.stdout.write(route(path.resolve(target || "")));
    return 0;
  }
  process.stderr.write("usage: agentpack <preflight|budget|route> <path>\n");
  return 2;
}

function preflight(root) {
  const changed = gitLines(root, ["status", "--short"]);
  const context = existing(root, Array.from(contextNames));
  const safety = existing(root, safetyFiles);
  const risky = existing(root, secretRisk);
  return [
    "# Agentpack Preflight",
    "",
    `- Git changed items: \`${changed.length}\``,
    `- Context files: \`${context.length ? context.join(", ") : "none"}\``,
    `- Safety files: \`${safety.length ? safety.join(", ") : "none"}\``,
    `- Secret-risk files: \`${risky.length ? risky.join(", ") : "none"}\``,
    "",
    "Do not read, print, copy or transmit secrets.",
    ""
  ].join("\n");
}

function budget(root) {
  const files = scanContext(root);
  const total = files.reduce((sum, item) => sum + item.tokens, 0);
  const lines = ["# Agentpack Context Budget", "", `Total estimated tokens: \`${total}\``, "", "| File | Estimated tokens | Status |", "| --- | ---: | --- |"];
  for (const item of files) {
    lines.push(`| \`${item.path}\` | ${item.tokens} | ${item.tokens >= 6000 ? "review" : "ok"} |`);
  }
  if (files.length === 0) {
    lines.push("| none | 0 | ok |");
  }
  return `${lines.join("\n")}\n`;
}

function route(taskFile) {
  const tasks = core.parseTasks(taskFile);
  const lines = ["# Agentpack Routes", "", "## Routes", ""];
  for (const task of tasks) {
    const item = core.routeTask(task);
    lines.push(`- \`${item.agent}\` as \`${item.role}\`: ${item.task}`);
  }
  lines.push("", "This plan does not start agents or call APIs.", "");
  return lines.join("\n");
}

function existing(root, names) {
  return names.filter((name) => fs.existsSync(path.join(root, name)));
}

function gitLines(root, args) {
  const result = childProcess.spawnSync("git", args, { cwd: root, encoding: "utf8" });
  if (result.status !== 0) {
    return [];
  }
  return result.stdout.split(/\r?\n/).filter(Boolean);
}

function scanContext(root) {
  const items = [];
  walk(root, (filePath) => {
    const name = path.basename(filePath);
    if (!contextNames.has(name) && !filePath.endsWith(".mdc")) {
      return;
    }
    const text = fs.readFileSync(filePath, "utf8");
    items.push({ path: path.relative(root, filePath), tokens: Math.round(text.length / 4) });
  });
  return items.sort((a, b) => b.tokens - a.tokens);
}

function walk(root, onFile) {
  if (!fs.existsSync(root)) {
    return;
  }
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    const full = path.join(root, entry.name);
    if (entry.isDirectory()) {
      if (!ignoredDirs.has(entry.name)) {
        walk(full, onFile);
      }
    } else if (entry.isFile()) {
      onFile(full);
    }
  }
}

if (require.main === module) {
  process.exitCode = main(process.argv.slice(2));
}

module.exports = {
  budget,
  preflight,
  route,
  scanContext
};

