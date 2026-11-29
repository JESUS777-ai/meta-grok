import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { attachSurface } from "./grok-surfaces.ts";
import { productionIntegrated, stages } from "./production.ts";
import { submissionState } from "./submission-state.ts";

describe("production stages", () => {
  it("does not treat the preview or a plugin package as a global rollout", () => {
    assert.equal(stages.find((row) => row.id === "preview")?.complete, true);
    assert.equal(stages.find((row) => row.id === "production")?.complete, false);
    assert.equal(stages.find((row) => row.id === "global")?.complete, false);
    assert.equal(productionIntegrated(), false);
    assert.equal(attachSurface("chat-product-tool").attached, false);
    assert.equal(attachSurface("build-marketplace").attached, false);
    assert.equal(attachSurface("future-official").attached, false);
  });

  it("pins a local commit and does not claim a marketplace submission", () => {
    const manifest = JSON.parse(
      readFileSync(new URL("../../packages/meta-grok-plugin/.grok-plugin/plugin.json", import.meta.url), "utf8"),
    ) as { grokComInstall: boolean; name: string };
    const catalog = JSON.parse(
      readFileSync(new URL("../../packages/meta-grok-plugin/CATALOG-ENTRY.json", import.meta.url), "utf8"),
    ) as { status: string; source: { sha: string }; listingEqualsGlobalIntegration: boolean };
    const pin = JSON.parse(readFileSync(new URL("./plugin-pin.json", import.meta.url), "utf8")) as {
      commit: string;
      earlierPluginCommit: string;
      marketplaceSubmitted: boolean;
      listingEqualsGlobalIntegration: boolean;
    };
    assert.equal(manifest.name, "meta-grok-scripture");
    assert.equal(manifest.grokComInstall, false);
    assert.equal(catalog.status, "draft");
    assert.equal(catalog.source.sha, "");
    assert.equal(catalog.listingEqualsGlobalIntegration, false);
    assert.equal(pin.marketplaceSubmitted, false);
    assert.equal(pin.listingEqualsGlobalIntegration, false);
    assert.match(pin.commit, /^[0-9a-f]{40}$/);
    const kind = execFileSync("git", ["cat-file", "-t", pin.commit], { encoding: "utf8" }).trim();
    assert.equal(kind, "commit");
    execFileSync("git", ["cat-file", "-e", `${pin.commit}:packages/meta-grok-plugin/.grok-plugin/plugin.json`]);
    execFileSync("git", ["cat-file", "-e", `${pin.commit}:packages/meta-grok-plugin/README.md`]);
    execFileSync("git", ["cat-file", "-e", `${pin.earlierPluginCommit}:packages/meta-grok-plugin/.grok-plugin/plugin.json`]);
    const packagePin = JSON.parse(
      readFileSync(new URL("../../packages/meta-grok-plugin/PIN.json", import.meta.url), "utf8"),
    ) as { commit: string };
    assert.equal(packagePin.commit, pin.commit);
    const states = JSON.parse(
      readFileSync(new URL("../../packages/meta-grok-plugin/STATES.json", import.meta.url), "utf8"),
    ) as typeof submissionState;
    assert.deepEqual(states, submissionState);
    assert.equal(states.submitted, false);
    assert.equal(states.ownerApproved, false);
    assert.equal(states.accepted, false);
    assert.equal(states.deployed, false);
    assert.equal(states.globallyAvailable, false);
    const validation = JSON.parse(
      readFileSync(new URL("../../packages/meta-grok-plugin/VALIDATION.json", import.meta.url), "utf8"),
    ) as { pushed: boolean; localPathEntry: string; urlEntryWithoutSha: string };
    assert.equal(validation.pushed, false);
    assert.equal(validation.localPathEntry, "pass");
    assert.equal(validation.urlEntryWithoutSha, "fail");
    const readme = readFileSync(new URL("../../packages/meta-grok-plugin/README.md", import.meta.url), "utf8");
    assert.match(readme, /not listed/);
    assert.match(readme, /tanach\.us/);
    assert.match(readme, /Owner approved a push/);
    assert.doesNotMatch(readme, /public-domain Bible text/);
    const publication = JSON.parse(readFileSync(new URL("./publication-status.json", import.meta.url), "utf8")) as {
      publicUrl: string | null;
      localCleanCommit: string;
      repositoryPublication: string;
      marketplaceAcceptance: string;
      grokIntegration: string;
      globalDeployment: string;
      pushAuthorized: boolean;
    };
    assert.equal(publication.publicUrl, null);
    assert.equal(publication.repositoryPublication, "local-only");
    assert.equal(publication.marketplaceAcceptance, "not-submitted");
    assert.equal(publication.grokIntegration, "not-integrated");
    assert.equal(publication.globalDeployment, "not-deployed");
    assert.equal(publication.pushAuthorized, false);
    assert.match(publication.localCleanCommit, /^[0-9a-f]{40}$/);
    const clean = execFileSync("git", ["rev-parse", "public-plugin"], { encoding: "utf8" }).trim();
    assert.equal(clean, publication.localCleanCommit);
    execFileSync("git", ["cat-file", "-e", `${clean}:skills/scripture/SKILL.md`]);
  });
});
