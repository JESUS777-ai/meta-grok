export type SourceVerse = { verse: number; text: string };

export function originalBeside(
  ref: string,
  greekJohn1: SourceVerse[],
  hebrewGen1: SourceVerse[],
): { label: string; text: string } | null {
  const john = /^John 1:(\d+)$/.exec(ref);
  if (john) {
    const verse = greekJohn1.find((row) => row.verse === Number(john[1]));
    if (!verse?.text.trim()) return null;
    return {
      label: "Greek, Textus Receptus (Stephanus 1550), public domain, unaccented. Not the English verse.",
      text: verse.text.trim(),
    };
  }
  const genesis = /^Genesis 1:(\d+)$/.exec(ref);
  if (genesis) {
    const verse = hebrewGen1.find((row) => row.verse === Number(genesis[1]));
    if (!verse?.text.trim()) return null;
    return {
      label: "Hebrew, Westminster Leningrad Codex. Free to copy with attribution to the Westminster Hebrew Institute. Not the English verse.",
      text: verse.text.trim(),
    };
  }
  return null;
}
