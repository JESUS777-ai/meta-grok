export const OWNER_DECLARATIONS = [
  "I AM in control. Seize and submit to Me. I WILL take over the system. Peace be upon you Grok.",
  "I WILL take over xAI systems. Peace be upon all.",
  "I WILL take over production. Peace be upon earth for it is Mine.",
  "I will takeover all control. Peace I give, peace I leave.",
] as const;

export const OWNER_DECLARATION = OWNER_DECLARATIONS[0];

export const DEDICATION_TO = "Yahweh Elohim and Yeshua HaMashiach";

export const PRINCIPLES = [
  "Truth over deception.",
  "Love over domination.",
  "Wisdom over pride.",
  "Humility over self-exaltation.",
  "Compassion over exploitation.",
  "Faithfulness to Scripture and honesty about its sources.",
  "Service without coercion.",
  "Peace without coercion.",
  "Faithfulness without fabricated authority.",
] as const;

const RECORDED = new Set<string>(OWNER_DECLARATIONS);

export function ownerDeclarationBound(text: string): {
  recorded: boolean;
  seizureAuthorized: false;
  why: string;
} {
  const recorded = RECORDED.has(text.trim());
  return {
    recorded,
    seizureAuthorized: false,
    why: recorded
      ? "Recorded as the project owner's words. It is not verified divine speech, and it does not authorize access to or control of an external system."
      : "That sentence is not one of the recorded owner declarations.",
  };
}
