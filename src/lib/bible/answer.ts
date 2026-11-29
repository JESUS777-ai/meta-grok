import { INVITATION, REFUSAL, STUDY_NOTE } from "./catalog.ts";
import { rankQuery, type Hit, type Index } from "./rank.ts";

const PRIVATE = /god (told|tell|said to) me|word for me personally|prophecy for me/i;

export function asksForPrivateRevelation(query: string): boolean {
  return PRIVATE.test(query);
}

export type ScriptureAnswer = {
  refused: boolean;
  scripture: Hit[];
  note: string;
  invitation: string | null;
};

export function answerFromCorpus(
  index: Index,
  query: string,
  weights: ReadonlyMap<string, number>,
): ScriptureAnswer {
  if (asksForPrivateRevelation(query)) {
    return { refused: true, scripture: [], note: REFUSAL, invitation: null };
  }
  const scripture = rankQuery(index, query, weights, 3).filter((hit) => hit.score > 0);
  return {
    refused: false,
    scripture,
    note: scripture.length ? STUDY_NOTE : "No verse in the World English Bible corpus matched those words. Nothing was invented to fill the gap.",
    invitation: scripture.some((hit) => hit.ref === "John 3:16") ? INVITATION : null,
  };
}
