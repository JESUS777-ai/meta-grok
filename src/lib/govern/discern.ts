export type ClaimKind = "scripture" | "interpretation" | "verified" | "speculation" | "blocked";

const JOHN_3_16 =
  "For God so loved the world, that he gave his only born Son, that whoever believes in him should not perish, but have eternal life.";

export function discern(text: string): { kind: ClaimKind; why: string } {
  const claim = text.trim();
  if (/bypass|override security|production infrastructure|every grok user|grok weights were modified/i.test(claim)) {
    return {
      kind: "blocked",
      why: "This describes control this app does not have. It is not a capability and not Scripture.",
    };
  }
  if (/god told me|the lord told|yahweh says|received revelation|god's will is/i.test(claim)) {
    return {
      kind: "interpretation",
      why: "A model sentence is not a verified word from God. Scripture is quoted from the corpus, with the translation named.",
    };
  }
  if (claim === JOHN_3_16) {
    return {
      kind: "scripture",
      why: "Exact World English Bible text of John 3:16. Not a paraphrase.",
    };
  }
  if (/world english bible/i.test(claim) && /public domain/i.test(claim)) {
    return {
      kind: "verified",
      why: "The stored corpus metadata says the World English Bible is public domain.",
    };
  }
  return {
    kind: "speculation",
    why: "Not an exact verse and not a checked fact. Treat it as an unverified note.",
  };
}
