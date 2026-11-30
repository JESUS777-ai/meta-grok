import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { OBSERVED_AT, OBSERVED_MODEL_IDS } from "@/lib/platform";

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
  .handler(async (): Promise<{ ok: false; error: string }> => {
    return {
      ok: false,
      error: "Stored notes are not public memory. This button does not read them or call the model.",
    };
  });
