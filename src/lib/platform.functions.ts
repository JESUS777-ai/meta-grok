import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { NOTE_CAP, NOTE_KEY, REVIEW_PROMPT } from "@/lib/platform";

const againInput = z.object({ again: z.boolean().optional() });

let modelCache: { ids: string[]; observedAt: string; at: number } | null = null;
const MODEL_CACHE_MS = 10 * 60 * 1000;

function logApiStatus(path: string, status: number) {
  console.error(`[xai] ${path} ${status}`);
}

export const listModels = createServerFn({ method: "POST" }).handler(
  async (): Promise<{ ok: true; ids: string[]; observedAt: string } | { ok: false; error: string }> => {
    if (modelCache && Date.now() - modelCache.at < MODEL_CACHE_MS) {
      return { ok: true, ids: modelCache.ids, observedAt: modelCache.observedAt };
    }
    const apiKey = process.env.XAI_API_KEY;
    if (!apiKey) return { ok: false, error: "The xAI API is not available in this environment." };
    const res = await fetch("https://api.x.ai/v1/models", {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    if (!res.ok) {
      logApiStatus("/v1/models", res.status);
      return { ok: false, error: `Model list failed (${res.status}).` };
    }
    const body = (await res.json()) as { data?: { id?: string }[] };
    const ids = (body.data ?? [])
      .map((model) => model.id)
      .filter((id): id is string => typeof id === "string")
      .sort();
    const observedAt = new Date().toISOString();
    modelCache = { ids, observedAt, at: Date.now() };
    return { ok: true, ids, observedAt };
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
        return { ok: true, text: prior.value, revision: Number(prior.revision), cached: true, capped: false };
      }
      if (prior && Number(prior.revision) >= NOTE_CAP) {
        return {
          ok: true,
          text: prior.value,
          revision: Number(prior.revision),
          cached: true,
          capped: true,
        };
      }
      const apiKey = process.env.XAI_API_KEY;
      if (!apiKey) return { ok: false, error: "The xAI API is not available in this environment." };
      const res = await fetch("https://api.x.ai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "grok-4.5",
          max_tokens: 180,
          temperature: 0.2,
          messages: [{ role: "user", content: REVIEW_PROMPT }],
        }),
      });
      if (!res.ok) {
        logApiStatus("/v1/chat/completions", res.status);
        return { ok: false, error: `The platform model returned ${res.status}.` };
      }
      const body = (await res.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      const text = (body.choices?.[0]?.message?.content ?? "").trim().slice(0, 500);
      if (!text) return { ok: false, error: "The platform model returned an empty note." };
      const saved = await sql<{ revision: number }>`
        insert into memory_cells (cell_key, value, author, revision)
        values (${NOTE_KEY}, ${text}, ${"api-review"}, 1)
        on conflict (cell_key) do update
          set value = excluded.value,
              author = excluded.author,
              revision = memory_cells.revision + 1,
              updated_at = now()
        returning revision
      `;
      return { ok: true, text, revision: Number(saved[0]?.revision ?? 1), cached: false, capped: false };
    },
  );
