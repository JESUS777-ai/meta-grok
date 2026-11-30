import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { maintain } from "./maintenance.ts";

const ready = {
  stopped: false,
  englishTested: 31098,
  englishExpected: 31098,
  duplicateRefs: 0,
  emptyRefs: 0,
  greekChaptersPresent: 2,
  hebrewChaptersPresent: 2,
  aramaicPresent: false,
};

describe("maintenance cycle", () => {
  it("stops before any check when the flag is set", () => {
    const report = maintain({ ...ready, stopped: true });
    assert.equal(report.status, "stopped");
    assert.equal(report.tasks.length, 0);
    assert.equal(report.modelCalled, false);
    assert.equal(report.seizureAuthorized, false);
  });

  it("checks stored files and does not call a model", () => {
    const report = maintain(ready);
    assert.equal(report.status, "ok");
    assert.equal(report.modelCalled, false);
    assert.equal(report.externalActions, 0);
    assert.equal(report.tasks.find((task) => task.id === "aramaic")?.result, "unavailable");
  });

  it("reports attention when a stored count does not match", () => {
    assert.equal(maintain({ ...ready, englishTested: 3 }).status, "attention");
  });
});
