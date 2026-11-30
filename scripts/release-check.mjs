#!/usr/bin/env node
/**
 * Fails the release if this tree claims a public deploy, an open board, or a
 * submitted plugin. It does not deploy and it does not print secrets.
 */
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const root = new URL("..", import.meta.url);

function read(path) {
  return readFileSync(new URL(path, root), "utf8");
}

const states = JSON.parse(read("packages/meta-grok-plugin/STATES.json"));
const failures = [];
for (const key of ["submitted", "accepted", "deployed", "globallyAvailable", "confirmedByPlatform"]) {
  if (states[key] !== false) failures.push(`plugin ${key} is not false`);
}
const env = read("docs/integration/env.example");
if (!env.includes("MCP_BEARER=\n")) failures.push("env.example is missing an empty MCP_BEARER");
if (/sk-|xai-[A-Za-z0-9]{8}/.test(env)) failures.push("env.example contains a secret-like value");

const scan = spawnSync(process.execPath, ["scripts/secret-scan.mjs"], {
  cwd: new URL(".", root),
  encoding: "utf8",
});
if (scan.status !== 0) {
  failures.push("tracked files matched a secret pattern");
  process.stderr.write(scan.stdout);
  process.stderr.write(scan.stderr);
}

const tests = spawnSync(
  process.execPath,
  [
    "--experimental-strip-types",
    "--test",
    "src/lib/health-report.test.ts",
    "src/lib/memory-access.test.ts",
    "src/lib/integration-readiness.test.ts",
  ],
  { cwd: new URL(".", root), encoding: "utf8" },
);
if (tests.status !== 0) {
  failures.push("release unit checks failed");
  process.stderr.write(tests.stdout);
  process.stderr.write(tests.stderr);
}

if (failures.length > 0) {
  console.error(JSON.stringify({ ok: false, failures }, null, 2));
  process.exit(1);
}
console.log(JSON.stringify({ ok: true, deployment: "not-public", pluginSubmitted: false }));
