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
  originalChaptersWired: boolean;
  secondChaptersAdded: boolean;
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
      title: "Show the stored John 1 Greek and Genesis 1 Hebrew beside the English verse",
      status: facts.originalChaptersWired ? "done" : "next",
      reason: facts.originalChaptersWired
        ? "Those two chapters come from the named files already in this app. A search for John 1 or Genesis 1 shows the matching line."
        : "The files are present, but search still returns only the first verse of each.",
    },
    {
      id: "more-original",
      title: "Add the next complete chapter from the same named files",
      status: facts.secondChaptersAdded ? "done" : "next",
      reason: facts.secondChaptersAdded
        ? "John 2 and Genesis 2 were copied after John 1 and Genesis 1 matched the same files verse for verse."
        : "The next complete chapters are still missing.",
    },
    {
      id: "aramaic",
      title: "Add Aramaic only when a named source file is present",
      status: "waiting",
      reason: "The source catalog that supplied the Greek and Hebrew has no Aramaic file. None was written from memory.",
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
