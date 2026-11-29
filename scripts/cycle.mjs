#!/usr/bin/env node
/**
 * One development-and-release cycle for this repository.
 * It may write a health route, run checks, build, and record the result.
 * It does not call a production deploy. There is no credential for one.
 */
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const healthPath = join(root, "src/routes/health.tsx");
const reportPath = join(root, "src/lib/cycle-report.json");
const backupDir = join(root, ".cycle-backup");
const releaseDir = join(root, "releases");
const devUrl = process.env.CYCLE_DEV_URL ?? "http://127.0.0.1:8080";

const healthSource = `import { createFileRoute } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";

export const Route = createFileRoute("/health")({
  component: HealthPage,
});

function HealthPage() {
  return (
    <SiteFrame>
      <p className="text-sm font-semibold tracking-wide text-lamp uppercase">Health</p>
      <h1 className="mt-2 font-display text-4xl">Preview is answering.</h1>
      <p className="mt-3 text-muted">This check does not mean a production deploy happened.</p>
    </SiteFrame>
  );
}
`;

function has(name) {
  return Boolean(process.env[name]);
}

function scanSecrets() {
  const key = process.env.XAI_API_KEY ?? "";
  const files = [
    "src/lib/cycle.ts",
    "src/lib/migrate.ts",
    "src/lib/migrate.functions.ts",
    "src/lib/platform.functions.ts",
    "src/routes/health.tsx",
    "scripts/cycle.mjs",
  ];
  for (const rel of files) {
    const path = join(root, rel);
    if (!existsSync(path)) continue;
    const text = readFileSync(path, "utf8");
    if (key && text.includes(key)) return false;
    if (/xai-[A-Za-z0-9]{20,}/.test(text)) return false;
  }
  return true;
}

function run(command, args) {
  const result = spawnSync(command, args, { cwd: root, encoding: "utf8", timeout: 180000 });
  return result.status === 0;
}

async function healthOk() {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    try {
      const res = await fetch(`${devUrl}/health`);
      const text = await res.text();
      if (res.status === 200 && text.includes("Preview is answering.")) return true;
    } catch {
      // Dev server may still be regenerating the route.
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  return false;
}

function restore(createdHealth) {
  if (!createdHealth) return;
  rmSync(healthPath, { force: true });
  const prior = join(backupDir, "health.tsx");
  if (existsSync(prior)) copyFileSync(prior, healthPath);
}

async function main() {
  mkdirSync(backupDir, { recursive: true });
  mkdirSync(releaseDir, { recursive: true });
  const rollbackOnly = process.argv.includes("--rollback");
  if (rollbackOnly) {
    const prior = join(backupDir, "health.tsx");
    if (existsSync(prior)) {
      copyFileSync(prior, healthPath);
      console.log("rollback-restored");
    } else {
      console.log("nothing-to-restore");
    }
    return;
  }

  let createdHealth = false;
  if (!existsSync(healthPath)) {
    writeFileSync(healthPath, healthSource);
    createdHealth = true;
  }

  const { decideRelease } = await import("../src/lib/cycle.ts");
  const secretsClean = scanSecrets();
  const testsPass = run("node", [
    "--experimental-strip-types",
    "--test",
    "src/lib/cycle.test.ts",
    "src/lib/migrate.test.ts",
    "src/lib/platform.test.ts",
    "src/lib/lightloop.test.ts",
  ]);
  const authPass = run("node", ["scripts/check-auth-invariant.mjs"]);
  const buildPass = testsPass && authPass && secretsClean ? run("npm", ["run", "build"]) : false;
  const healthPass = buildPass ? await healthOk() : false;
  const decision = decideRelease({
    testsPass,
    authPass,
    secretsClean,
    buildPass,
    healthPass,
    productionCredential: has("VERCEL_TOKEN"),
    mutated: createdHealth,
  });
  if (decision.rollback) restore(createdHealth);

  const prior = existsSync(reportPath) ? JSON.parse(readFileSync(reportPath, "utf8")) : { id: "cycle-0" };
  const number = Number(String(prior.id).replace("cycle-", "")) + 1;
  const report = {
    id: `cycle-${number}`,
    status: decision.preview === "ship" ? "passed" : "held",
    at: new Date().toISOString(),
    preview: decision.preview,
    production: decision.production,
    reason: decision.reason,
    git: existsSync(join(root, ".git")),
    databaseUrl: has("DATABASE_URL"),
    xaiKey: has("XAI_API_KEY"),
    vercelToken: has("VERCEL_TOKEN"),
    health: healthPass,
    rollback: decision.rollback,
    wroteHealthRoute: createdHealth && !decision.rollback,
    missing: [
      has("VERCEL_TOKEN") ? null : "VERCEL_TOKEN",
      has("DATABASE_URL") ? null : "DATABASE_URL for a hosted board outside this preview",
      "A Grok client source repository",
      "A production admin API",
    ].filter(Boolean),
  };
  writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
  writeFileSync(join(releaseDir, `${report.id}.json`), `${JSON.stringify(report, null, 2)}\n`);
  console.log(JSON.stringify({ id: report.id, preview: report.preview, production: report.production, rollback: report.rollback }));
  if (decision.preview !== "ship") process.exit(1);
}

main();
