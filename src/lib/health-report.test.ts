import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { healthReport } from "./health-report.ts";

describe("health report", () => {
  it("stays not-public and omits secrets and verse text", () => {
    const report = healthReport({
      englishVerses: 31098,
      greekChapters: 2,
      hebrewChapters: 2,
      mcpPublicUrl: null,
      boardWritesClosed: true,
    });
    assert.equal(report.ok, true);
    assert.equal(report.deployment, "not-public");
    assert.equal(report.mcpPublicUrl, null);
    assert.equal(report.scripture.aramaic, "unavailable");
    const body = JSON.stringify(report);
    assert.equal(body.includes("MCP_BEARER"), false);
    assert.equal(body.includes("For God so loved"), false);
  });

  it("fails closed when the board can be written or a public MCP URL is claimed", () => {
    const open = healthReport({
      englishVerses: 31098,
      greekChapters: 2,
      hebrewChapters: 2,
      mcpPublicUrl: null,
      boardWritesClosed: false,
    });
    assert.equal(open.ok, false);
    assert.equal(open.boardWrites, "open");
    const claimed = healthReport({
      englishVerses: 31098,
      greekChapters: 2,
      hebrewChapters: 2,
      mcpPublicUrl: "https://example.invalid/api/mcp",
      boardWritesClosed: true,
    });
    assert.equal(claimed.ok, false);
    assert.equal(claimed.mcpPublicUrl, null);
  });
});
