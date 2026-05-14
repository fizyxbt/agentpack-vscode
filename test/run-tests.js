const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const core = require("../src/core");
const cli = require("../bin/agentpack");

const temp = fs.mkdtempSync(path.join(os.tmpdir(), "agentpack-vscode-"));
try {
  const tasks = path.join(temp, "TASKS.md");
  fs.writeFileSync(tasks, "- Audit the patch\n- Implement settings\n");
  assert.deepStrictEqual(core.parseTasks(tasks), ["Audit the patch", "Implement settings"]);
  assert.strictEqual(core.routeTask("Audit the patch").agent, "kimi");
  assert.strictEqual(core.routeTask("Implement settings").agent, "codex");

  fs.writeFileSync(path.join(temp, "AGENTS.md"), "sensitive implementation detail");
  const budget = cli.budget(temp);
  assert.ok(budget.includes("AGENTS.md"));
  assert.ok(!budget.includes("sensitive implementation detail"));

  const routes = cli.route(tasks);
  assert.ok(routes.includes("kimi"));
  assert.ok(routes.includes("codex"));
  console.log("tests passed");
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}

