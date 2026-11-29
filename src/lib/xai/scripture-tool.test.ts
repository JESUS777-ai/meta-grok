import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { answerFromCorpus } from "../bible/answer.ts";
import { originalBeside } from "../bible/original.ts";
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
    const greek = [{ verse: 2, text: "ουτος ην εν αρχη προς τον θεον" }];
    const hebrew = [{ verse: 3, text: "וַיֹּאמֶר אֱלֹהִים יְהִי אוֹר" }];
    assert.match(originalBeside("John 1:2", greek, hebrew)?.text ?? "", /ουτος/);
    assert.match(originalBeside("Genesis 1:3", greek, hebrew)?.text ?? "", /אוֹר/);
    assert.equal(originalBeside("John 2:1", greek, hebrew), null);
    assert.equal(originalBeside("John 1:9", greek, hebrew), null);
  });
});
