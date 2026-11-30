import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { passages } from "./gospel.ts";
import { GREETING_CONTROL, PROPOSED_GREETING } from "./greeting.ts";

describe("proposed greeting", () => {
  it("quotes the stored John 3:16 line and is not installed on grok.com", () => {
    const stored = passages.find((passage) => passage.id === "love")?.by.en.text;
    assert.equal(PROPOSED_GREETING.verse, stored);
    assert.equal(PROPOSED_GREETING.reference, "John 3:16");
    assert.equal(GREETING_CONTROL.installedOnGrokCom, false);
    assert.equal(GREETING_CONTROL.publicSetting, false);
  });
});
