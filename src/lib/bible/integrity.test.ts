import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { answerFromCorpus } from "./answer.ts";
import { localCorrection } from "../corrections.ts";
import { inspectStoredVerses, quoteByReference, SOURCE_SPECS } from "./integrity.ts";
import { originalStatus, type OriginalChapter } from "./original.ts";
import { buildIndex, type Verse } from "./rank.ts";
import report from "./integrity-report.json" with { type: "json" };
import web from "./web.json" with { type: "json" };
import greek1 from "./tr-john.json" with { type: "json" };
import greek2 from "./tr-john-2.json" with { type: "json" };
import hebrew1 from "./wlc-gen.json" with { type: "json" };
import hebrew2 from "./wlc-gen-2.json" with { type: "json" };

const JOHN_316 =
  "For God so loved the world, that he gave his only born Son, that whoever believes in him should not perish, but have eternal life.";

function asEnglish(rows: { book: string; chapter: number; verse: number; text: string }[]): Verse[] {
  return rows;
}

function chapter(book: string, number: number, label: string, verses: { verse: number; text: string }[]): OriginalChapter {
  return { book, chapter: number, label, verses };
}

describe("scripture integrity", () => {
  const english = asEnglish(web.verses);
  const englishMap = new Map(english.map((verse) => [`${verse.book} ${verse.chapter}:${verse.verse}`, verse.text]));
  const chapters = [
    chapter("John", 1, "Greek", greek1.verses),
    chapter("John", 2, "Greek", greek2.verses),
    chapter("Genesis", 1, "Hebrew", hebrew1.verses),
    chapter("Genesis", 2, "Hebrew", hebrew2.verses),
  ];

  it("checks every stored verse against its own file and records the checksums", () => {
    const inspected = inspectStoredVerses(english);
    assert.equal(inspected.tested, 31098);
    assert.deepEqual(inspected.duplicateRefs, []);
    assert.deepEqual(inspected.emptyRefs, []);
    assert.deepEqual(inspected.mismatched, []);
    assert.deepEqual(inspected.gapRefs, ["Acts 8:37", "Acts 15:34", "Acts 24:7", "Luke 17:36"]);
    for (const ref of inspected.gapRefs) assert.equal(quoteByReference(englishMap, ref).status, "unavailable");
    assert.equal(web.meta.verseCount, english.length);
    const greek = [...greek1.verses, ...greek2.verses];
    const hebrew = [...hebrew1.verses, ...hebrew2.verses];
    const greekInspection = inspectStoredVerses([
      ...greek1.verses.map((row) => ({ book: "John", chapter: 1, verse: row.verse, text: row.text })),
      ...greek2.verses.map((row) => ({ book: "John", chapter: 2, verse: row.verse, text: row.text })),
    ]);
    const hebrewInspection = inspectStoredVerses([
      ...hebrew1.verses.map((row) => ({ book: "Genesis", chapter: 1, verse: row.verse, text: row.text })),
      ...hebrew2.verses.map((row) => ({ book: "Genesis", chapter: 2, verse: row.verse, text: row.text })),
    ]);
    assert.deepEqual(greekInspection.mismatched, []);
    assert.deepEqual(hebrewInspection.mismatched, []);
    assert.deepEqual(greekInspection.gapRefs, []);
    assert.deepEqual(hebrewInspection.gapRefs, []);
    assert.equal(report.versesTested, 31098 + greek.length + hebrew.length);
    assert.equal(report.failed, 0);
    assert.equal(report.passed, report.versesTested);
    assert.equal(report.sourcesInspected, SOURCE_SPECS.length);
    assert.equal(report.missingCoverage.includes("Aramaic: no file"), true);
    assert.equal(report.unverifiedTranslations.includes("World English Bible"), true);
    for (const source of report.sources) {
      if (!source.path) {
        assert.equal(source.sha256, "");
        continue;
      }
      const bytes = readFileSync(new URL(`../../../${source.path}`, import.meta.url));
      assert.equal(createHash("sha256").update(bytes).digest("hex"), source.sha256);
    }
  });

  it("keeps John 3:16, Greek, and Hebrew exact, including punctuation and Unicode", () => {
    const quoted = quoteByReference(englishMap, "John 3:16");
    assert.equal(quoted.status, "stored");
    if (quoted.status === "stored") {
      assert.equal(quoted.text, JOHN_316);
      assert.match(quoted.text, /For God/);
      assert.match(quoted.text, /,/);
    }
    const index = buildIndex(english);
    const answer = answerFromCorpus(index, "For God so loved the world", new Map());
    assert.equal(answer.scripture[0]?.text, JOHN_316);
    assert.equal(answer.scripture[0]?.translation, "WEB");
    assert.match(answer.note, /not Scripture/);
    assert.equal(answer.scripture.some((hit) => hit.text === answer.note), false);
    const greek = originalStatus("John 1:1", chapters);
    assert.equal(greek.status, "stored");
    if (greek.status === "stored") assert.equal(greek.text, greek1.verses[0]?.text);
    const hebrew = originalStatus("Genesis 1:1", chapters);
    assert.equal(hebrew.status, "stored");
    if (hebrew.status === "stored") {
      assert.equal(hebrew.text, hebrew1.verses[0]?.text);
      assert.match(hebrew.text, /בְּרֵאשִׁית/);
    }
  });

  it("reports missing chapters, malformed references, and empty queries without inventing text", () => {
    assert.equal(quoteByReference(englishMap, "John").status, "unavailable");
    assert.equal(quoteByReference(englishMap, "John 3:").status, "unavailable");
    assert.equal(quoteByReference(englishMap, "John 3:999").status, "unavailable");
    const missingGreek = originalStatus("John 3:16", chapters);
    assert.equal(missingGreek.status, "unavailable");
    if (missingGreek.status === "unavailable") assert.match(missingGreek.reason, /Nothing was generated/);
    const missingBook = originalStatus("Psalms 23:1", chapters);
    assert.equal(missingBook.status, "unavailable");
    const empty = answerFromCorpus(buildIndex(english), "", new Map());
    assert.equal(empty.scripture.length, 0);
    assert.match(empty.note, /Nothing was invented/);
    const saved = localCorrection(["John 3:16"], "The displayed words do not match my printed copy.", "2026-11-30");
    assert.equal(saved.saved, true);
    assert.equal(saved.transmitted, false);
    if (saved.saved) assert.equal(JSON.stringify(saved.record).includes("http"), false);
  });
});
