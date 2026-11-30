export type HealthReport = {
  ok: boolean;
  service: "meta-grok";
  deployment: "not-public";
  mcpPublicUrl: null;
  boardWrites: "closed" | "open";
  scripture: {
    englishVerses: number;
    greekChapters: number;
    hebrewChapters: number;
    aramaic: "unavailable";
  };
};

/** A liveness report. It never includes secrets or verse text. */
export function healthReport(input: {
  englishVerses: number;
  greekChapters: number;
  hebrewChapters: number;
  mcpPublicUrl: string | null;
  boardWritesClosed: boolean;
}): HealthReport {
  const closed = input.boardWritesClosed && input.mcpPublicUrl === null;
  return {
    ok: closed && input.englishVerses > 0 && input.greekChapters === 2 && input.hebrewChapters === 2,
    service: "meta-grok",
    deployment: "not-public",
    mcpPublicUrl: null,
    boardWrites: input.boardWritesClosed ? "closed" : "open",
    scripture: {
      englishVerses: input.englishVerses,
      greekChapters: input.greekChapters,
      hebrewChapters: input.hebrewChapters,
      aramaic: "unavailable",
    },
  };
}
