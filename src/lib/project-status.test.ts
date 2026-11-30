import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { correctionError } from "./corrections.ts";
import { projectStatus } from "./project-status.ts";

describe("project status", () => {
  it("does not claim a public URL or a Grok install", () => {
    assert.match(projectStatus.milestone, /Not installed in Grok/);
    assert.equal(projectStatus.integration.some((line) => line.includes("Public site: none")), true);
    assert.equal(projectStatus.integration.some((line) => line.includes("Every Grok user: no")), true);
    assert.equal(correctionError("short"), "Say what is wrong, in at least a few words.");
    assert.equal(correctionError("The cited verse text does not match the copy I checked."), null);
  });
});
