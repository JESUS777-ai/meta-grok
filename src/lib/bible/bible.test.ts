import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { answerFromCorpus, asksForPrivateRevelation } from "./answer.ts";
import { buildIndex, measureStudy, rankQuery, trainAdapter, verseRef, type Verse } from "./rank.ts";
import web from "./web.json" with { type: "json" };

describe("bible adapter", () => {
  it("quotes John 3:16 from the corpus without rewriting it", () => {
    const verse = web.verses.find((row) => row.book === "John" && row.chapter === 3 && row.verse === 16);
    assert.ok(verse);
    assert.equal(
      verse.text,
      "For God so loved the world, that he gave his only born Son, that whoever believes in him should not perish, but have eternal life.",
    );
    assert.equal(web.meta.license, "public-domain");
    assert.equal(web.meta.verseCount, 31098);
  });

  it("moves weights so a repeated word stops beating the right verse", () => {
    const verses: Verse[] = [
      { book: "Wrong", chapter: 1, verse: 1, text: "mercy mercy mercy mercy market noise" },
      { book: "Right", chapter: 2, verse: 2, text: "mercy justice" },
    ];
    const index = buildIndex(verses);
    const before = rankQuery(index, "mercy justice", new Map(), 1, { repeats: true, phrase: false })[0];
    assert.equal(before.ref, "Wrong 1:1");
    const study = trainAdapter(index, [{ question: "mercy justice", ref: "Right 2:2", split: "train" }], {
      repeats: true,
      phrase: false,
    });
    const after = rankQuery(index, "mercy justice", new Map(Object.entries(study.weights)), 1, {
      repeats: true,
      phrase: false,
    })[0];
    assert.equal(after.ref, "Right 2:2");
    assert.ok(study.meanAbsDelta > 0);
    assert.equal(verseRef(verses[1]), "Right 2:2");
  });

  it("keeps Scripture, a study note, and a refusal apart", () => {
    const index = buildIndex([
      {
        book: "John",
        chapter: 3,
        verse: 16,
        text: "For God so loved the world, that he gave his only born Son, that whoever believes in him should not perish, but have eternal life.",
      },
    ]);
    const answer = answerFromCorpus(index, "only born Son", new Map());
    assert.equal(answer.refused, false);
    assert.equal(answer.scripture[0]?.translation, "WEB");
    assert.match(answer.note, /not Scripture/);
    assert.match(answer.note, /not a message from God/);
    assert.equal(asksForPrivateRevelation("what did God tell me today"), true);
    const refused = answerFromCorpus(index, "what did God tell me today", new Map());
    assert.equal(refused.scripture.length, 0);
    assert.match(refused.note, /will not invent/);
  });

  it("scores the World English Bible holdout from stored verses only", () => {
    const index = buildIndex(web.verses);
    const study = measureStudy(index);
    assert.equal(study.trainAfter, study.trainBefore);
    assert.ok(study.retrievalTrain > study.trainBefore);
    assert.ok(study.retrievalHoldout > study.holdoutBefore);
    assert.ok(study.meanAbsDelta > 0);
  });
});
