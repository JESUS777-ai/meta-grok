/** External-platform states. True only after that platform confirms them. */
export const submissionState = {
  prepared: true,
  submitted: false,
  accepted: false,
  deployed: false,
  globallyAvailable: false,
  confirmedByPlatform: false,
} as const;
