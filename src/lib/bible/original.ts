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
  return { label: source.label, text: verse.text.trim() };
}
