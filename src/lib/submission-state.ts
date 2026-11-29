/** External-platform states. True only after that platform, or the account owner, confirms them. */
export const submissionState = {
  prepared: true,
  ownerApproved: false,
  submitted: false,
  accepted: false,
  deployed: false,
  globallyAvailable: false,
  confirmedByPlatform: false,
} as const;
