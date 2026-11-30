import { createServerFn } from "@tanstack/react-start";
import type { ModelScore } from "@/lib/migrate";

const SCORE_KEY = "migration-score";

type Stored = {
  baseline: ModelScore;
  successor: ModelScore & { toolUsed: boolean };
  baselineText: string;
  successorText: string;
};

export const runMigrationBenchmark = createServerFn({ method: "POST" }).handler(
  async (): Promise<{ ok: true; cached: boolean; score: Stored } | { ok: false; error: string }> => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const existing = await sql<{ value: string }>`
      select value from memory_cells where cell_key = ${SCORE_KEY}
    `;
    if (existing[0]) {
      return { ok: true, cached: true, score: JSON.parse(existing[0].value) as Stored };
    }
    return {
      ok: false,
      error: "A new comparison is closed. This button does not call the model or write the board.",
    };
  },
);

