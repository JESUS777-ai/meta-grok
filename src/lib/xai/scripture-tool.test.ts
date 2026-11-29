import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { answerFromCorpus } from "../bible/answer.ts";
import { readFileSync } from "node:fs";
import { GREEK_LABEL, HEBREW_LABEL, originalBeside } from "../bible/original.ts";
import { buildIndex } from "../bible/rank.ts";
import { SCRIPTURE_TOOL, scriptureToolOutput } from "./scripture-tool.ts";

describe("scripture tool package", () => {
  it("is a function tool whose result is an exact verse, not a paraphrase", () => {
    assert.equal(SCRIPTURE_TOOL.type, "function");
    assert.equal(SCRIPTURE_TOOL.name, "quote_scripture");
    assert.equal(SCRIPTURE_TOOL.parameters.type, "object");
    const index = buildIndex([
      {
        book: "John",
        chapter: 3,
        verse: 16,
        text: "For God so loved the world, that he gave his only born Son, that whoever believes in him should not perish, but have eternal life.",
      },
    ]);
    const raw = scriptureToolOutput(answerFromCorpus(index, "only born Son", new Map()));
    const parsed = JSON.parse(raw) as { verses: { ref: string; text: string }[]; refused: boolean };
    assert.equal(parsed.refused, false);
    assert.equal(parsed.verses[0]?.ref, "John 3:16");
    assert.match(parsed.verses[0]?.text ?? "", /only born Son/);
  });

  it("does not cite a verse that shares only one word", () => {
    const index = buildIndex([
      {
        book: "John",
        chapter: 3,
        verse: 16,
        text: "For God so loved the world, that he gave his only born Son, that whoever believes in him should not perish, but have eternal life.",
      },
    ]);
    const answer = answerFromCorpus(index, "xylophone market", new Map());
    assert.equal(answer.scripture.length, 0);
    const loved = answerFromCorpus(index, "loved", new Map());
    assert.equal(loved.scripture.length, 0);
  });

  it("returns the stored original line for that verse and nothing for another chapter", () => {
    const greek = [{ book: "John", chapter: 1, label: GREEK_LABEL, verses: [{ verse: 2, text: "ουτος ην εν αρχη προς τον θεον" }] }];
    const hebrew = [{ book: "Genesis", chapter: 1, label: HEBREW_LABEL, verses: [{ verse: 3, text: "וַיֹּאמֶר אֱלֹהִים יְהִי אוֹר" }] }];
    assert.match(originalBeside("John 1:2", greek)?.text ?? "", /ουτος/);
    assert.match(originalBeside("Genesis 1:3", hebrew)?.text ?? "", /אוֹר/);
    assert.equal(originalBeside("John 2:1", greek), null);
    assert.match(originalBeside("John 1:2", greek)?.label ?? "", /Textus Receptus/);
    assert.match(originalBeside("Genesis 1:3", hebrew)?.label ?? "", /Westminster/);
  });

  it("reads John 2 and Genesis 2 from the named files without changing a letter", () => {
    const john2 = JSON.parse(readFileSync(new URL("../bible/tr-john-2.json", import.meta.url), "utf8")) as {
      meta: { edition: string };
      verses: { verse: number; text: string }[];
    };
    const gen2 = JSON.parse(readFileSync(new URL("../bible/wlc-gen-2.json", import.meta.url), "utf8")) as {
      meta: { attribution: string };
      verses: { verse: number; text: string }[];
    };
    assert.equal(john2.verses.length, 25);
    assert.equal(gen2.verses.length, 25);
    assert.equal(john2.meta.edition, "Textus Receptus (Stephanus 1550)");
    assert.match(gen2.meta.attribution, /Westminster/);
    const chapters = [
      { book: "John", chapter: 2, label: GREEK_LABEL, verses: john2.verses },
      { book: "Genesis", chapter: 2, label: HEBREW_LABEL, verses: gen2.verses },
    ];
    assert.equal(originalBeside("John 2:1", chapters)?.text, john2.verses[0].text.trim());
    assert.equal(originalBeside("Genesis 2:25", chapters)?.text, gen2.verses[24].text.trim());
    assert.equal(originalBeside("John 3:1", chapters), null);
    assert.match(john2.verses[0].text, /^και τη ημερα τη τριτη /);
    assert.match(gen2.verses[0].text, /^וַיְכֻלּוּ הַשָּׁמַיִם/);
  });
});
