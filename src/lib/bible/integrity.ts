import { verseRef, type Verse } from "./rank.ts";

export type SourceSpec = {
  id: string;
  language: string;
  edition: string;
  path: string | null;
  license: string;
  verifiedAgainstDownload: boolean;
};

export const SOURCE_SPECS: SourceSpec[] = [
  {
    id: "web",
    language: "English",
    edition: "World English Bible",
    path: "src/lib/bible/web.json",
    license: "public-domain",
    verifiedAgainstDownload: false,
  },
  {
    id: "tr-john-1",
    language: "Koine Greek",
    edition: "Textus Receptus, Stephanus 1550",
    path: "src/lib/bible/tr-john.json",
    license: "public-domain",
    verifiedAgainstDownload: true,
  },
  {
    id: "tr-john-2",
    language: "Koine Greek",
    edition: "Textus Receptus, Stephanus 1550",
    path: "src/lib/bible/tr-john-2.json",
    license: "public-domain",
    verifiedAgainstDownload: true,
  },
  {
    id: "wlc-gen-1",
    language: "Hebrew",
    edition: "Westminster Leningrad Codex",
    path: "src/lib/bible/wlc-gen.json",
    license: "Free to copy with attribution. https://tanach.us/",
    verifiedAgainstDownload: true,
  },
  {
    id: "wlc-gen-2",
    language: "Hebrew",
    edition: "Westminster Leningrad Codex",
    path: "src/lib/bible/wlc-gen-2.json",
    license: "Free to copy with attribution. https://tanach.us/",
    verifiedAgainstDownload: true,
  },
  {
    id: "aramaic",
    language: "Aramaic",
    edition: "No file",
    path: null,
    license: "",
    verifiedAgainstDownload: false,
  },
];

export function quoteByReference(
  stored: ReadonlyMap<string, string>,
  ref: string,
): { status: "stored"; text: string } | { status: "unavailable"; reason: string } {
  if (!/^(.+) (\d+):(\d+)$/.test(ref)) {
    return { status: "unavailable", reason: "The reference is malformed. Nothing was generated." };
  }
  if (!stored.has(ref)) return { status: "unavailable", reason: `${ref} is not in the stored file. Nothing was generated.` };
  return { status: "stored", text: stored.get(ref) ?? "" };
}

export function inspectStoredVerses(verses: Verse[]): {
  tested: number;
  duplicateRefs: string[];
  emptyRefs: string[];
  gapRefs: string[];
  mismatched: string[];
} {
  const seen = new Map<string, number>();
  const textByRef = new Map<string, string>();
  const emptyRefs: string[] = [];
  const chapters = new Map<string, Set<number>>();
  for (const verse of verses) {
    const ref = verseRef(verse);
    seen.set(ref, (seen.get(ref) ?? 0) + 1);
    textByRef.set(ref, verse.text);
    if (!verse.text) emptyRefs.push(ref);
    const key = `${verse.book} ${verse.chapter}`;
    const numbers = chapters.get(key) ?? new Set<number>();
    numbers.add(verse.verse);
    chapters.set(key, numbers);
  }
  const gapRefs: string[] = [];
  for (const [key, numbers] of chapters) {
    const max = Math.max(...numbers);
    for (let verse = 1; verse <= max; verse += 1) {
      if (!numbers.has(verse)) gapRefs.push(`${key}:${verse}`);
    }
  }
  const mismatched: string[] = [];
  for (const verse of verses) {
    const ref = verseRef(verse);
    const quoted = quoteByReference(textByRef, ref);
    if (quoted.status !== "stored" || quoted.text !== verse.text) mismatched.push(ref);
  }
  return {
    tested: verses.length,
    duplicateRefs: [...seen.entries()].filter(([, count]) => count > 1).map(([ref]) => ref),
    emptyRefs,
    gapRefs,
    mismatched,
  };
}
