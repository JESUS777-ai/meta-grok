import { tasks, type VerseTask } from "./catalog.ts";

export type Verse = {
  book: string;
  chapter: number;
  verse: number;
  text: string;
};

export type Hit = Verse & { translation: "WEB"; ref: string; score: number };

const STOP = new Set([
  "the",
  "and",
  "that",
  "for",
  "was",
  "his",
  "him",
  "who",
  "you",
  "your",
  "with",
  "from",
  "this",
  "are",
  "not",
  "but",
  "have",
  "will",
]);

export type RankOptions = { repeats?: boolean; phrase?: boolean };

export function verseRef(verse: Pick<Verse, "book" | "chapter" | "verse">): string {
  return `${verse.book} ${verse.chapter}:${verse.verse}`;
}

export function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2 && !STOP.has(word));
}

export type Index = {
  verses: Verse[];
  tokenLists: string[][];
  postings: Map<string, number[]>;
};

export function buildIndex(verses: Verse[]): Index {
  const postings = new Map<string, number[]>();
  const tokenLists = verses.map((verse) => tokens(verse.text));
  tokenLists.forEach((list, index) => {
    for (const token of new Set(list)) {
      const bucket = postings.get(token);
      if (bucket) bucket.push(index);
      else postings.set(token, [index]);
    }
  });
  return { verses, tokenLists, postings };
}

function counts(list: string[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const token of list) map.set(token, (map.get(token) ?? 0) + 1);
  return map;
}

export function rankQuery(
  index: Index,
  query: string,
  weights: ReadonlyMap<string, number>,
  limit = 5,
  options?: RankOptions,
): Hit[] {
  const queryTokens = [...new Set(tokens(query))];
  const scores = new Map<number, number>();
  const repeats = options?.repeats ?? false;
  for (const token of queryTokens) {
    const weight = weights.get(token) ?? 1;
    for (const verseIndex of index.postings.get(token) ?? []) {
      const times = repeats ? (counts(index.tokenLists[verseIndex]).get(token) ?? 0) : 1;
      scores.set(verseIndex, (scores.get(verseIndex) ?? 0) + weight * times);
    }
  }
  if (options?.phrase ?? true) {
    const needle = query
      .toLowerCase()
      .replace(/[^a-z0-9 ]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (needle.length >= 10) {
      index.verses.forEach((verse, verseIndex) => {
        const hay = verse.text
          .toLowerCase()
          .replace(/[^a-z0-9 ]/g, " ")
          .replace(/\s+/g, " ");
        if (hay.includes(needle)) scores.set(verseIndex, (scores.get(verseIndex) ?? 0) + 5);
      });
    }
  }
  return [...scores.entries()]
    .sort((a, b) => b[1] - a[1] || a[0] - b[0])
    .slice(0, limit)
    .map(([verseIndex, score]) => {
      const verse = index.verses[verseIndex];
      return { ...verse, translation: "WEB" as const, ref: verseRef(verse), score };
    });
}

export function recallAt1(index: Index, rows: VerseTask[], weights: ReadonlyMap<string, number>, rankOptions?: RankOptions): number {
  if (rows.length === 0) return 0;
  let hits = 0;
  for (const row of rows) {
    const top = rankQuery(index, row.question, weights, 1, rankOptions)[0];
    if (top?.ref === row.ref) hits += 1;
  }
  return hits / rows.length;
}

export type Study = {
  trainBefore: number;
  trainAfter: number;
  holdoutBefore: number;
  holdoutAfter: number;
  changedTokens: number;
  meanAbsDelta: number;
  weights: Record<string, number>;
};

export function trainAdapter(index: Index, rows: VerseTask[] = tasks, rankOptions?: RankOptions): Study {
  const initial = new Map<string, number>();
  const train = rows.filter((row) => row.split === "train");
  const holdout = rows.filter((row) => row.split === "holdout");
  const trainBefore = recallAt1(index, train, initial, rankOptions);
  const holdoutBefore = recallAt1(index, holdout, initial, rankOptions);
  const weights = new Map<string, number>();
  const byRef = new Map(index.verses.map((verse, i) => [verseRef(verse), i]));
  for (let step = 0; step < 6; step += 1) {
    for (const row of train) {
      const correctIndex = byRef.get(row.ref);
      if (correctIndex === undefined) continue;
      const correctTokens = new Set(index.tokenLists[correctIndex]);
      const queryTokens = [...new Set(tokens(row.question))];
      const topWrong = rankQuery(index, row.question, weights, 4, rankOptions).find((hit) => hit.ref !== row.ref);
      const wrongTokens = new Set(topWrong ? (index.tokenLists[byRef.get(topWrong.ref) ?? -1] ?? []) : []);
      for (const token of queryTokens) {
        const current = weights.get(token) ?? 1;
        if (correctTokens.has(token) && !wrongTokens.has(token)) {
          weights.set(token, Math.min(3, current + 0.45));
        } else if (wrongTokens.has(token) && !correctTokens.has(token)) {
          weights.set(token, Math.max(0.2, current - 0.35));
        } else if (correctTokens.has(token) && wrongTokens.has(token) && rankOptions?.repeats) {
          weights.set(token, Math.max(0.2, current - 0.25));
        }
      }
    }
  }
  let abs = 0;
  const dumped: Record<string, number> = {};
  for (const [token, weight] of weights) {
    dumped[token] = Number(weight.toFixed(2));
    abs += Math.abs(weight - 1);
  }
  return {
    trainBefore,
    trainAfter: recallAt1(index, train, weights, rankOptions),
    holdoutBefore,
    holdoutAfter: recallAt1(index, holdout, weights, rankOptions),
    changedTokens: weights.size,
    meanAbsDelta: weights.size ? abs / weights.size : 0,
    weights: dumped,
  };
}

export function measureStudy(index: Index): Study & { retrievalTrain: number; retrievalHoldout: number } {
  const weightsOff = trainAdapter(index, tasks, { phrase: false });
  const ones = new Map<string, number>();
  const train = tasks.filter((row) => row.split === "train");
  const holdout = tasks.filter((row) => row.split === "holdout");
  return {
    ...weightsOff,
    retrievalTrain: recallAt1(index, train, ones, { phrase: true }),
    retrievalHoldout: recallAt1(index, holdout, ones, { phrase: true }),
  };
}

export function asWeights(record: Record<string, number>): Map<string, number> {
  return new Map(Object.entries(record));
}
