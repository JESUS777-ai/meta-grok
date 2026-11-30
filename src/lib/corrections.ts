export const CORRECTION_KEY = "metagrok.corrections";

export function correctionError(note: string): string | null {
  const text = note.trim();
  if (text.length < 8) return "Say what is wrong, in at least a few words.";
  if (text.length > 500) return "Keep the note under 500 characters.";
  return null;
}
