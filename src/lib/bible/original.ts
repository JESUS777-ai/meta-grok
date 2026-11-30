export type SourceVerse = { verse: number; text: string };

export type OriginalChapter = {
  book: string;
  chapter: number;
  label: string;
  verses: SourceVerse[];
};

export const GREEK_LABEL =
  "Greek, Textus Receptus (Stephanus 1550), public domain, unaccented. Not a translation and not the English verse.";

export const HEBREW_LABEL =
  "Hebrew, Westminster Leningrad Codex. Free to copy with attribution to the Westminster Hebrew Institute. Not a translation and not the English verse.";

export function originalBeside(
  ref: string,
  chapters: OriginalChapter[],
): { label: string; text: string } | null {
  const match = /^(.+) (\d+):(\d+)$/.exec(ref);
  if (!match) return null;
  const source = chapters.find((row) => row.book === match[1] && row.chapter === Number(match[2]));
  if (!source) return null;
  const verse = source.verses.find((row) => row.verse === Number(match[3]));
  if (!verse?.text.trim()) return null;
  return { label: source.label, text: verse.text };
}

export function originalStatus(
  ref: string,
  chapters: OriginalChapter[],
):
  | { status: "stored"; label: string; text: string }
  | { status: "unavailable"; reason: string } {
  const match = /^(.+) (\d+):(\d+)$/.exec(ref);
  if (!match) {
    return { status: "unavailable", reason: "The reference is not in Book chapter:verse form. Nothing was generated." };
  }
  const book = match[1] ?? "";
  const chapter = Number(match[2]);
  const verseNo = Number(match[3]);
  const source = chapters.find((row) => row.book === book && row.chapter === chapter);
  if (!source) {
    const sameBook = chapters.some((row) => row.book === book);
    const scope = sameBook
      ? `${book} ${chapter} is not in the stored original-language files.`
      : `No original-language file is stored for ${book}.`;
    return { status: "unavailable", reason: `${scope} Nothing was generated.` };
  }
  const verse = source.verses.find((row) => row.verse === verseNo);
  if (!verse?.text.trim()) {
    return { status: "unavailable", reason: `${book} ${chapter}:${verseNo} is not in the stored chapter. Nothing was generated.` };
  }
  return { status: "stored", label: source.label, text: verse.text };
}
