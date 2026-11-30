import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { localCorrection } from "./corrections.ts";
import { canReadCell, canWriteCell, visibleCells, type OwnedCell } from "./memory-access.ts";

const privateA: OwnedCell = { key: "journal", ownerId: "user-a" };
const privateB: OwnedCell = { key: "journal", ownerId: "user-b" };
const notice: OwnedCell = { key: "covenant", ownerId: null };
const orphan: OwnedCell = { key: "platform-note", ownerId: null };

describe("memory access", () => {
  it("keeps one account from reading or changing another account's cell", () => {
    const alice = { userId: "user-a" };
    assert.equal(canReadCell(alice, privateB), false);
    assert.equal(canWriteCell(alice, privateB), false);
    assert.equal(canReadCell(alice, privateA), true);
    assert.equal(canWriteCell(alice, privateA), false);
    const shown = visibleCells(
      [
        { ...privateA, value: "only alice" },
        { ...privateB, value: "only bob" },
      ],
      alice,
    );
    assert.deepEqual(shown.map((cell) => cell.value), ["only alice"]);
  });

  it("rejects anonymous readers, stale sessions, and deleted owners", () => {
    assert.equal(canReadCell({ userId: null }, privateA), false);
    assert.equal(canReadCell({ userId: "" }, privateA), false);
    assert.equal(canReadCell({ userId: "user-a" }, orphan), false);
    assert.equal(canReadCell({ userId: "user-a" }, notice), true);
    assert.equal(canReadCell({ userId: null }, notice), true);
    const saved = localCorrection(["John 3:16"], "The quotation on this device looks wrong.", "2026-11-30");
    assert.equal(saved.transmitted, false);
  });
});
