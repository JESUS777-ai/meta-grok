import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { NOTE_KEY, OBSERVED_AT, OBSERVED_MODEL_IDS } from "@/lib/platform";

const againInput = z.object({ again: z.boolean().optional() });

let modelCache: { ids: string[]; observedAt: string; at: number } | null = null;
const MODEL_CACHE_MS = 10 * 60 * 1000;

export const listModels = createServerFn({ method: "POST" }).handler(
  async (): Promise<{ ok: true; ids: string[]; observedAt: string } | { ok: false; error: string }> => {
    if (modelCache && Date.now() - modelCache.at < MODEL_CACHE_MS) {
      return { ok: true, ids: modelCache.ids, observedAt: modelCache.observedAt };
    }
    const ids = [...OBSERVED_MODEL_IDS];
    modelCache = { ids, observedAt: OBSERVED_AT, at: Date.now() };
    return { ok: true, ids, observedAt: OBSERVED_AT };
  },
);

export const requestPlatformNote = createServerFn({ method: "POST" })
  .validator((input: unknown) => againInput.parse(input ?? {}))
  .handler(
    async ({
      data,
    }): Promise<
      | { ok: true; text: string; revision: number; cached: boolean; capped: boolean }
      | { ok: false; error: string }
    > => {
      const { getSql } = await import("@/lib/db");
      const sql = await getSql();
      const existing = await sql<{ value: string; revision: number }>`
        select value, revision from memory_cells where cell_key = ${NOTE_KEY}
      `;
      const prior = existing[0];
      if (prior && !data.again) {
        return { ok: true, text: prior.value, revision: Number(prior.revision), cached: true, capped: true };
      }
      return {
        ok: false,
        error: "New notes are closed. This button does not call the model or write the board.",
      };
    },
  );
