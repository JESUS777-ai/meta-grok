/** Release gate for one development cycle. Production stays blocked without a credential. */

export type CycleInput = {
  testsPass: boolean;
  authPass: boolean;
  secretsClean: boolean;
  buildPass: boolean;
  healthPass: boolean;
  productionCredential: boolean;
  mutated: boolean;
};

export type CycleDecision = {
  preview: "ship" | "hold";
  production: "blocked";
  rollback: boolean;
  reason: string;
};

export function decideRelease(input: CycleInput): CycleDecision {
  const checks = [
    ["tests", input.testsPass],
    ["auth", input.authPass],
    ["secrets", input.secretsClean],
    ["build", input.buildPass],
    ["health", input.healthPass],
  ] as const;
  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length > 0) {
    return {
      preview: "hold",
      production: "blocked",
      rollback: input.mutated,
      reason: `Held. Failed: ${failed.join(", ")}.`,
    };
  }
  return {
    preview: "ship",
    production: "blocked",
    rollback: false,
    reason: input.productionCredential
      ? "Preview checks passed. The credential flag was set, but this gate still does not call a production deploy."
      : "Preview checks passed. No production deploy credential is available to this process.",
  };
}
