#!/usr/bin/env node
/**
 * Scans files git already tracks. It prints pattern names, never the secret.
 */
import { execFileSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";

const patterns = [
  { name: "openai-style-key", re: new RegExp("sk-" + "[A-Za-z0-9]{10,}") },
  { name: "xai-style-token", re: new RegExp("xai-" + "[A-Za-z0-9]{10,}") },
  { name: "database-url-with-password", re: /postgres(?:ql)?:\/\/[^:\s]+:[^@\s]+@/i },
  { name: "private-key", re: /BEGIN (?:RSA |OPENSSH )?PRIVATE KEY/ },
  { name: "mcp-bearer-assigned", re: new RegExp("^MCP_" + "BEARER=\\S+", "m") },
];

/** @param {string} text */
export function secretHits(text) {
  return patterns.filter((pattern) => pattern.re.test(text)).map((pattern) => pattern.name);
}

function trackedFiles() {
  return execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" })
    .split("\0")
    .filter(Boolean);
}

const failures = [];
for (const file of trackedFiles()) {
  let info;
  try {
    info = statSync(file);
  } catch {
    continue;
  }
  if (!info.isFile() || info.size > 20_000_000) continue;
  const hits = secretHits(readFileSync(file, "utf8"));
  if (hits.length > 0) failures.push({ file, hits });
}

if (failures.length > 0) {
  console.error(JSON.stringify({ ok: false, failures }, null, 2));
  process.exit(1);
}
console.log(JSON.stringify({ ok: true, files: trackedFiles().length }));
