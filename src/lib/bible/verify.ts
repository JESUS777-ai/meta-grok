export type VerseRow = { verse: number; text: string };

export type Inspection = {
  count: number;
  duplicateVerses: number[];
  missingVerses: number[];
  emptyVerses: number[];
};

export function inspectVerses(verses: VerseRow[]): Inspection {
  const seen = new Map<number, number>();
  const emptyVerses: number[] = [];
  for (const row of verses) {
    seen.set(row.verse, (seen.get(row.verse) ?? 0) + 1);
    if (!row.text) emptyVerses.push(row.verse);
  }
  const numbers = [...seen.keys()];
  const max = numbers.reduce((highest, verse) => Math.max(highest, verse), 0);
  const duplicateVerses = [...seen.entries()].filter(([, count]) => count > 1).map(([verse]) => verse);
  const missingVerses: number[] = [];
  for (let verse = 1; verse <= max; verse += 1) {
    if (!seen.has(verse)) missingVerses.push(verse);
  }
  return { count: verses.length, duplicateVerses, missingVerses, emptyVerses };
}

export function alteredVerses(local: VerseRow[], remote: VerseRow[]): number[] {
  const remoteByVerse = new Map(remote.map((row) => [row.verse, row.text]));
  const localByVerse = new Map(local.map((row) => [row.verse, row.text]));
  const numbers = new Set([...remoteByVerse.keys(), ...localByVerse.keys()]);
  return [...numbers].filter((verse) => localByVerse.get(verse) !== remoteByVerse.get(verse)).sort((a, b) => a - b);
}
