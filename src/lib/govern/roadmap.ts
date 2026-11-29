export type RoadmapStatus = "done" | "next" | "blocked" | "waiting";

export type RoadmapItem = {
  id: string;
  title: string;
  status: RoadmapStatus;
  reason: string;
};

export function planRoadmap(facts: {
  retrievalHoldout: number;
  holdoutAfter: number;
  productionCredential: boolean;
  weakCitationGuarded: boolean;
}): RoadmapItem[] {
  const phraseWins = facts.retrievalHoldout >= facts.holdoutAfter;
  const items: RoadmapItem[] = [
    {
      id: "ranker",
      title: "Keep phrase retrieval as the default",
      status: phraseWins ? "done" : "next",
      reason: phraseWins
        ? "Phrase retrieval is at least as strong as the weight adapter on holdout."
        : "The weight adapter won the holdout, so it should become the default.",
    },
    {
      id: "weak-citation",
      title: "Do not cite a verse from a single shared word",
      status: facts.weakCitationGuarded ? "done" : "next",
      reason: facts.weakCitationGuarded
        ? "A shown verse must share two content words with the question, or contain the phrase."
        : "Single-word overlap was still being returned as if it were the verse asked for.",
    },
    {
      id: "original-languages",
      title: "Add Greek or Hebrew only from a named public-domain file",
      status: "waiting",
      reason: "John 1:1 and Genesis 1:1 are samples. Inventing the rest would be a false text.",
    },
    {
      id: "production",
      title: "Install this app inside Grok",
      status: "blocked",
      reason: facts.productionCredential
        ? "A production credential is present. This branch is not written to use it."
        : "No production credential. Choosing this would be an unauthorized claim, not engineering.",
    },
  ];
  let sawNext = items.some((item) => item.status === "next");
  if (!sawNext) {
    const waiting = items.find((item) => item.status === "waiting");
    if (waiting) {
      waiting.status = "next";
      sawNext = true;
    }
  }
  return items;
}
