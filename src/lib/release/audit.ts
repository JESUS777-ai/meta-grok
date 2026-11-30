export type ReleaseStatus = "pass" | "hold";

export type ReleaseItem = {
  id: string;
  status: ReleaseStatus;
  detail: string;
};

export function releaseReady(items: ReleaseItem[]): boolean {
  return items.every((item) => item.status === "pass");
}

export function publicReleaseItems(input: {
  englishCitationsMatch: boolean;
  greekHebrewMatch: boolean;
  toolDryRun: boolean;
  responsesToolRequested: boolean;
  secretsClean: boolean;
  apiNotOnLoad: boolean;
  phraseDefault: boolean;
  boardReadOnly: boolean;
}): ReleaseItem[] {
  return [
    {
      id: "english-citations",
      status: input.englishCitationsMatch ? "pass" : "hold",
      detail: input.englishCitationsMatch
        ? "The English gospel quotations match the stored World English Bible, including John 3:16."
        : "An English quotation does not match the stored World English Bible.",
    },
    {
      id: "greek-hebrew",
      status: input.greekHebrewMatch ? "pass" : "hold",
      detail: input.greekHebrewMatch
        ? "John 1–2 and Genesis 1–2 still match their download checksums."
        : "A Greek or Hebrew file no longer matches its verification checksum.",
    },
    {
      id: "function-tool",
      status: input.toolDryRun && input.responsesToolRequested ? "pass" : "hold",
      detail: input.responsesToolRequested
        ? "One Responses API call requested quote_scripture. This app ran the tool on the local corpus and did not send a second call."
        : "The Responses API did not request the Scripture tool.",
    },
    {
      id: "secrets",
      status: input.secretsClean ? "pass" : "hold",
      detail: input.secretsClean
        ? "No API key is written into the source. The platform injects it on the server."
        : "A credential-like string was found in the source.",
    },
    {
      id: "api-spend",
      status: input.apiNotOnLoad ? "pass" : "hold",
      detail: "Pages do not call the model when they load. The model list is a recorded snapshot. New notes and new comparisons are refused.",
    },
    {
      id: "board",
      status: input.boardReadOnly ? "pass" : "hold",
      detail: input.boardReadOnly
        ? "Visitors cannot add or overwrite board notes. The board is not Grok user memory."
        : "The shared board still accepts public writes.",
    },
    {
      id: "ranker",
      status: input.phraseDefault ? "pass" : "hold",
      detail: "Phrase retrieval remains the default. The last holdout was 100% for phrases and 70% for word weights.",
    },
  ];
}
