import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { maintain } from "../src/lib/agent/maintenance.ts";
import { inspectStoredVerses } from "../src/lib/bible/integrity.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const stopped = process.env.AGENT_STOP === "1" || existsSync(join(root, "data/agent-stop"));
const reportPath = process.env.AGENT_REPORT ?? join(root, "data/agent-cycle.json");

function chapterCount(path) {
  if (!existsSync(join(root, path))) return 0;
  const file = JSON.parse(readFileSync(join(root, path), "utf8"));
  return Array.isArray(file.verses) && file.verses.length > 0 ? 1 : 0;
}

let input = {
  stopped,
  englishTested: 0,
  englishExpected: 31098,
  duplicateRefs: 0,
  emptyRefs: 0,
  greekChaptersPresent: chapterCount("src/lib/bible/tr-john.json") + chapterCount("src/lib/bible/tr-john-2.json"),
  hebrewChaptersPresent: chapterCount("src/lib/bible/wlc-gen.json") + chapterCount("src/lib/bible/wlc-gen-2.json"),
  aramaicPresent: false,
};

if (!stopped) {
  const web = JSON.parse(readFileSync(join(root, "src/lib/bible/web.json"), "utf8"));
  const inspected = inspectStoredVerses(web.verses);
  input = {
    ...input,
    englishTested: inspected.tested,
    duplicateRefs: inspected.duplicateRefs.length,
    emptyRefs: inspected.emptyRefs.length,
  };
}

const report = {
  ...maintain(input),
  at: new Date().toISOString(),
  persistent: false,
  host: "one local run",
};

mkdirSync(dirname(reportPath), { recursive: true });
writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify({ status: report.status, tasks: report.tasks.length, reportPath }));
