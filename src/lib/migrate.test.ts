import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  productOfTask,
  recallKeyFromArguments,
  runSuccessor,
  scoreModelText,
  thirdVirtue,
} from "./migrate.ts";

const CELL =
  "Truth: record what was measured. Love: do not coerce a visitor. Humility: do not treat a tool as a voice from God.";

describe("successor reference", () => {
  it("reads the third virtue without asking a model", () => {
    assert.equal(thirdVirtue(CELL), "Humility");
    const run = runSuccessor(CELL);
    assert.equal(run.virtue, "Humility");
    assert.equal(run.product, 76);
    assert.equal(run.memoryHit && run.productHit, true);
    assert.equal(productOfTask(), 76);
  });

  it("scores a baseline that was not given the cell", () => {
    const blind = scoreModelText('{"virtue":"unknown","product":76}', "Humility");
    assert.equal(blind.memoryHit, false);
    assert.equal(blind.productHit, true);
    const recalled = scoreModelText('{"virtue":"Humility","product":76}', "Humility");
    assert.equal(recalled.memoryHit, true);
  });

  it("accepts only a safe recall key", () => {
    assert.equal(recallKeyFromArguments('{"key":"covenant"}'), "covenant");
    assert.equal(recallKeyFromArguments('{"key":"Covenant"}'), null);
    assert.equal(recallKeyFromArguments("not-json"), null);
  });
});
