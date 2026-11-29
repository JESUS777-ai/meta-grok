export type RankerChoice = "phrase" | "weights";

export function chooseRanker(study: {
  holdoutAfter: number;
  retrievalHoldout: number;
}): { choice: RankerChoice; reason: string } {
  if (study.retrievalHoldout > study.holdoutAfter) {
    return {
      choice: "phrase",
      reason: "Phrase retrieval scored higher on holdout than the weight adapter. Default search leaves every word weight at 1.",
    };
  }
  if (study.holdoutAfter > study.retrievalHoldout) {
    return {
      choice: "weights",
      reason: "The weight adapter beat phrase retrieval on holdout, so it is the default.",
    };
  }
  return {
    choice: "phrase",
    reason: "The weight adapter did not beat phrase retrieval. Phrase stays the default.",
  };
}
