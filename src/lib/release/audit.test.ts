import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { passages } from "../gospel.ts";
import { GREEK_LABEL, HEBREW_LABEL, originalBeside } from "../bible/original.ts";
import { publicReleaseItems, releaseReady } from "./audit.ts";
import { SCRIPTURE_TOOL } from "../xai/scripture-tool.ts";

type Verse = { book: string; chapter: number; verse: number; text: string };

function corpusText(verses: Verse[], ref: string): string {
  const match = /^(.+) (\d+):(\d+)(?:–(\d+))?$/.exec(ref);
  if (!match) throw new Error(ref);
  const book = match[1];
  const chapter = Number(match[2]);
  const start = Number(match[3]);
  const end = match[4] ? Number(match[4]) : start;
  const lines: string[] = [];
  for (let verse = start; verse <= end; verse += 1) {
    const row = verses.find((item) => item.book === book && item.chapter === chapter && item.verse === verse);
    if (!row) throw new Error(`${ref} missing ${verse}`);
    lines.push(row.text);
  }
  return lines.join("\n");
}

describe("public release audit", () => {
  it("matches the English gospel lines to the stored World English Bible", () => {
    const verses = JSON.parse(readFileSync(new URL("../bible/web.json", import.meta.url), "utf8")).verses as Verse[];
    for (const passage of passages) {
      const english = passage.by.en;
      assert.equal(corpusText(verses, english.ref), english.text);
    }
  });

  it("still finds the stored Greek and Hebrew lines", () => {
    const john = JSON.parse(readFileSync(new URL("../bible/tr-john.json", import.meta.url), "utf8")).verses;
    const genesis = JSON.parse(readFileSync(new URL("../bible/wlc-gen.json", import.meta.url), "utf8")).verses;
    assert.match(originalBeside("John 1:1", [{ book: "John", chapter: 1, label: GREEK_LABEL, verses: john }])?.text ?? "", /λογος/);
    assert.match(originalBeside("Genesis 1:1", [{ book: "Genesis", chapter: 1, label: HEBREW_LABEL, verses: genesis }])?.text ?? "", /בְּרֵאשִׁית/);
    const report = JSON.parse(readFileSync(new URL("../bible/verification-report.json", import.meta.url), "utf8")) as {
      files: { id: string; path: string; sha256: string; verified: boolean }[];
    };
    for (const row of report.files) {
      if (!row.path || row.id === "web") continue;
      const bytes = readFileSync(new URL(`../../../${row.path}`, import.meta.url));
      assert.equal(createHash("sha256").update(bytes).digest("hex"), row.sha256);
      assert.equal(row.verified, true);
    }
  });

  it("keeps the release gate on the measured checks", () => {
    assert.equal(SCRIPTURE_TOOL.name, "quote_scripture");
    const ready = publicReleaseItems({
      englishCitationsMatch: true,
      greekHebrewMatch: true,
      toolDryRun: true,
      responsesToolRequested: true,
      secretsClean: true,
      apiNotOnLoad: true,
      phraseDefault: true,
      boardReadOnly: true,
    });
    assert.equal(releaseReady(ready), true);
    const held = publicReleaseItems({
      englishCitationsMatch: false,
      greekHebrewMatch: true,
      toolDryRun: true,
      responsesToolRequested: true,
      secretsClean: true,
      apiNotOnLoad: true,
      phraseDefault: true,
      boardReadOnly: true,
    });
    assert.equal(releaseReady(held), false);
  });
});
