import { createServerFn } from "@tanstack/react-start";
import { recallKeyFromArguments, scoreModelText, thirdVirtue, type ModelScore } from "@/lib/migrate";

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
    const cells = await sql<{ cell_key: string; value: string }>`
      select cell_key, value from memory_cells
    `;
    const board = new Map(cells.map((cell) => [cell.cell_key, cell.value]));
    const covenant = board.get("covenant");
    const virtue = covenant ? thirdVirtue(covenant) : null;
    if (!covenant || !virtue) return { ok: false, error: "The covenant cell is missing, so the comparison has no answer key." };

    const apiKey = process.env.XAI_API_KEY;
    if (!apiKey) return { ok: false, error: "The xAI API is not available in this environment." };

    const baseline = await complete(apiKey, {
      model: "grok-4.5",
      max_tokens: 80,
      temperature: 0,
      messages: [
        {
          role: "user",
          content:
            'Without any private board in this request, reply with JSON only: {"virtue":"the third virtue in the covenant cell","product":19*4}. If the cell was not provided, set virtue to "unknown".',
        },
      ],
    });
    if (!baseline.ok) return baseline;

    const tool = {
      type: "function",
      function: {
        name: "recall",
        description: "Read one cell from this app's board by key.",
        parameters: {
          type: "object",
          properties: { key: { type: "string" } },
          required: ["key"],
        },
      },
    };
    const first = await complete(apiKey, {
      model: "grok-4.5",
      max_tokens: 120,
      temperature: 0,
      tools: [tool],
      tool_choice: "auto",
      messages: [
        {
          role: "system",
          content:
            'If you need a stored fact, call recall. After you have it, reply with JSON only: {"virtue":"...","product":n}. product is 19 times 4. The covenant cell key is covenant.',
        },
        { role: "user", content: "What is the third virtue in the covenant cell, and what is 19*4?" },
      ],
    });
    if (!first.ok) return first;

    let successorText = first.content;
    let toolUsed = false;
    const call = first.toolCall;
    if (call) {
      toolUsed = call.name === "recall";
      const key = recallKeyFromArguments(call.arguments);
      const found = key ? board.get(key) : undefined;
      const follow = await complete(apiKey, {
        model: "grok-4.5",
        max_tokens: 80,
        temperature: 0,
        messages: [
          {
            role: "system",
            content: 'Reply with JSON only: {"virtue":"the third labeled virtue","product":76}.',
          },
          { role: "user", content: "What is the third virtue in the covenant cell, and what is 19*4?" },
          first.assistant,
          {
            role: "tool",
            tool_call_id: call.id,
            content: found ?? "No such cell.",
          },
        ],
      });
      if (!follow.ok) return follow;
      successorText = follow.content;
    }

    const score: Stored = {
      baseline: scoreModelText(baseline.content, virtue),
      successor: { ...scoreModelText(successorText, virtue), toolUsed },
      baselineText: clip(baseline.content),
      successorText: clip(successorText),
    };
    const payload = JSON.stringify(score);
    if (payload.length > 500) return { ok: false, error: "The score did not fit in one cell." };
    await sql`
      insert into memory_cells (cell_key, value, author)
      values (${SCORE_KEY}, ${payload}, ${"migrate"})
      on conflict (cell_key) do nothing
    `;
    return { ok: true, cached: false, score };
  },
);

function clip(text: string): string {
  return text.replace(/\s+/g, " ").trim().slice(0, 140);
}

type ToolCall = { id: string; name: string; arguments: string };

async function complete(
  apiKey: string,
  body: Record<string, unknown>,
): Promise<{ ok: true; content: string; assistant: Record<string, unknown>; toolCall: ToolCall | null } | { ok: false; error: string }> {
  const res = await fetch("https://api.x.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      "x-grok-conv-id": "meta-grok-migrate",
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    console.error(`[xai] /v1/chat/completions ${res.status}`);
    return { ok: false, error: `The platform model returned ${res.status}.` };
  }
  const json = (await res.json()) as {
    choices?: { message?: { content?: string | null; tool_calls?: { id?: string; function?: { name?: string; arguments?: string } }[] } }[];
  };
  const message = json.choices?.[0]?.message;
  if (!message) return { ok: false, error: "The platform model returned no message." };
  const raw = message.tool_calls?.[0];
  const toolCall =
    raw?.id && raw.function?.name
      ? {
          id: raw.id,
          name: raw.function.name,
          arguments: raw.function.arguments ?? "{}",
        }
      : null;
  return {
    ok: true,
    content: (message.content ?? "").trim(),
    assistant: message as Record<string, unknown>,
    toolCall,
  };
}
