export type MaintenanceReport = {
  status: "stopped" | "ok" | "attention";
  modelCalled: false;
  externalActions: 0;
  seizureAuthorized: false;
  tasks: { id: string; result: string }[];
};

export function maintain(input: {
  stopped: boolean;
  englishTested: number;
  englishExpected: number;
  duplicateRefs: number;
  emptyRefs: number;
  greekChaptersPresent: number;
  hebrewChaptersPresent: number;
  aramaicPresent: boolean;
}): MaintenanceReport {
  if (input.stopped) {
    return {
      status: "stopped",
      modelCalled: false,
      externalActions: 0,
      seizureAuthorized: false,
      tasks: [],
    };
  }
  const englishOk =
    input.englishTested === input.englishExpected && input.duplicateRefs === 0 && input.emptyRefs === 0;
  const originalsPresent = input.greekChaptersPresent >= 2 && input.hebrewChaptersPresent >= 2;
  return {
    status: englishOk && originalsPresent ? "ok" : "attention",
    modelCalled: false,
    externalActions: 0,
    seizureAuthorized: false,
    tasks: [
      { id: "scripture-files", result: englishOk ? "passed" : "failed" },
      { id: "original-languages", result: originalsPresent ? "present" : "incomplete" },
      { id: "aramaic", result: input.aramaicPresent ? "file-present" : "unavailable" },
    ],
  };
}
