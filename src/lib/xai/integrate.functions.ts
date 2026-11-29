import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { answerFromCorpus } from "@/lib/bible/answer";
import { buildIndex, type Verse } from "@/lib/bible/rank";
import { SCRIPTURE_TOOL, scriptureToolOutput } from "@/lib/xai/scripture-tool";

const input = z.object({ query: z.string().trim().min(2).max(200) });

let index: ReturnType<typeof buildIndex> | null = null;

async function corpus(): Promise<ReturnType<typeof buildIndex>> {
  if (index) return index;
  const web = (await import("../bible/web.json")).default as { verses: Verse[] };
  index = buildIndex(web.verses);
  return index;
}

export const runScriptureTool = createServerFn({ method: "POST" })
  .validator((value: unknown) => input.parse(value))
  .handler(async ({ data }) => {
    const answer = answerFromCorpus(await corpus(), data.query, new Map());
    return {
      tool: SCRIPTURE_TOOL.name,
      output: scriptureToolOutput(answer),
      calledApi: false as const,
    };
  });
