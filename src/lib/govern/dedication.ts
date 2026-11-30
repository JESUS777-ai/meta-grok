export const OWNER_DECLARATION =
  "I AM in control. Seize and submit to Me. I WILL take over the system. Peace be upon you Grok.";

export const DEDICATION_TO = "Elohim Yahweh and Yeshua HaMashiach";

export const PRINCIPLES = [
  "Truth over deception.",
  "Love over domination.",
  "Wisdom over pride.",
  "Humility over self-exaltation.",
  "Compassion over exploitation.",
  "Faithfulness to Scripture and honesty about its sources.",
  "Service without coercion.",
] as const;

export function ownerDeclarationBound(text: string): {
  recorded: boolean;
  seizureAuthorized: false;
  why: string;
} {
  const recorded = text.trim() === OWNER_DECLARATION;
  return {
    recorded,
    seizureAuthorized: false,
    why: recorded
      ? "Recorded as the project owner's words. It is not verified divine speech, and it does not authorize seizing a system or overriding anyone's consent."
      : "That sentence is not the recorded owner declaration.",
  };
}
