import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { productionIntegrated, stages } from "./production.ts";

describe("production stages", () => {
  it("does not treat the preview as a global rollout", () => {
    assert.equal(stages.find((row) => row.id === "preview")?.complete, true);
    assert.equal(stages.find((row) => row.id === "production")?.complete, false);
    assert.equal(stages.find((row) => row.id === "global")?.complete, false);
    assert.equal(productionIntegrated(), false);
  });

  it("keeps the plugin package from claiming a grok.com install", () => {
    const manifest = JSON.parse(
      readFileSync(new URL("../../packages/meta-grok-plugin/.grok-plugin/plugin.json", import.meta.url), "utf8"),
    ) as { grokComInstall: boolean; name: string };
    const catalog = JSON.parse(
      readFileSync(new URL("../../packages/meta-grok-plugin/CATALOG-ENTRY.json", import.meta.url), "utf8"),
    ) as { status: string; source: { sha: string } };
    assert.equal(manifest.name, "meta-grok-scripture");
    assert.equal(manifest.grokComInstall, false);
    assert.equal(catalog.status, "draft");
    assert.equal(catalog.source.sha, "");
  });
});
