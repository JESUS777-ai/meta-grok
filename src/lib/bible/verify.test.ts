import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { alteredVerses, inspectVerses } from "./verify.ts";

describe("source verification", () => {
  it("finds a gap, a duplicate, and an altered verse", () => {
    const shape = inspectVerses([
      { verse: 1, text: "a" },
      { verse: 1, text: "a" },
      { verse: 3, text: "" },
    ]);
    assert.deepEqual(shape.duplicateVerses, [1]);
    assert.deepEqual(shape.missingVerses, [2]);
    assert.deepEqual(shape.emptyVerses, [3]);
    assert.deepEqual(
      alteredVerses(
        [{ verse: 1, text: "local" }],
        [{ verse: 1, text: "remote" }],
      ),
      [1],
    );
  });

  it("keeps the written report tied to the current file bytes", () => {
    const report = JSON.parse(readFileSync(new URL("./verification-report.json", import.meta.url), "utf8")) as {
      phraseRetrievalDefault: boolean;
      files: { id: string; path: string; sha256: string; verified: boolean; compared: string }[];
      collections: { aramaic: { verified: boolean }[]; greek: { verified: boolean }[]; hebrew: { verified: boolean }[] };
    };
    assert.equal(report.phraseRetrievalDefault, true);
    assert.equal(report.collections.aramaic[0]?.verified, false);
    for (const row of report.collections.greek.concat(report.collections.hebrew)) {
      assert.equal(row.verified, true);
    }
    for (const row of report.files) {
      if (!row.path) continue;
      const bytes = readFileSync(new URL(`../../../${row.path}`, import.meta.url));
      assert.equal(createHash("sha256").update(bytes).digest("hex"), row.sha256);
      if (row.id === "web") assert.equal(row.verified, false);
    }
  });
});
