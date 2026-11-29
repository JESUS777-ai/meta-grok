import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { answerFromCorpus } from "@/lib/bible/answer";
import { crossReferences } from "@/lib/bible/catalog";
import { asWeights, buildIndex, measureStudy, type Hit, type Verse } from "@/lib/bible/rank";
import { chooseRanker } from "@/lib/govern/decide";
import { planRoadmap } from "@/lib/govern/roadmap";

const queryInput = z.object({
  query: z.string().trim().min(2).max(200),
  adapted: z.boolean().optional(),
});

type Loaded = {
  index: ReturnType<typeof buildIndex>;
  study: ReturnType<typeof measureStudy>;
  greek: string;
  hebrew: string;
};

let loaded: Loaded | null = null;

async function load(): Promise<Loaded> {
  if (loaded) return loaded;
  const web = (await import("./web.json")).default as {
    verses: Verse[];
  };
  const greek = (await import("./tr-john.json")).default as {
    verses: { verse: number; text: string }[];
  };
  const hebrew = (await import("./wlc-gen.json")).default as {
    verses: { verse: number; text: string }[];
  };
  const index = buildIndex(web.verses);
  loaded = {
    index,
    study: measureStudy(index),
    greek: greek.verses[0]?.text ?? "",
    hebrew: hebrew.verses[0]?.text ?? "",
  };
  return loaded;
}

export const scriptureStudy = createServerFn({ method: "POST" }).handler(async () => {
  const { study } = await load();
  const ranker = chooseRanker(study);
  return {
    translation: "World English Bible",
    license: "public-domain",
    verseCount: 31098,
    trainBefore: study.trainBefore,
    trainAfter: study.trainAfter,
    holdoutBefore: study.holdoutBefore,
    holdoutAfter: study.holdoutAfter,
    retrievalTrain: study.retrievalTrain,
    retrievalHoldout: study.retrievalHoldout,
    changedTokens: study.changedTokens,
    meanAbsDelta: Number(study.meanAbsDelta.toFixed(3)),
    ranker: ranker.choice,
    rankerReason: ranker.reason,
    roadmap: planRoadmap({
      retrievalHoldout: study.retrievalHoldout,
      holdoutAfter: study.holdoutAfter,
      productionCredential: false,
      weakCitationGuarded: true,
    }),
    grokWeights: "unchanged",
    productionDeploy: "blocked" as const,
    deployReason:
      "This process has no credential that can publish a model, or this app, to every Grok user.",
  };
});

export const searchScripture = createServerFn({ method: "POST" })
  .validator((input: unknown) => queryInput.parse(input))
  .handler(async ({ data }): Promise<{
    answer: { refused: boolean; scripture: Hit[]; note: string; invitation: string | null };
    languages: { label: string; text: string }[];
    links: { to: string; note: string }[];
  }> => {
    const { index, study, greek, hebrew } = await load();
    const weights = data.adapted === true ? asWeights(study.weights) : new Map<string, number>();
    const answer = answerFromCorpus(index, data.query, weights);
    const top = answer.scripture[0]?.ref;
    const languages: { label: string; text: string }[] = [];
    if (top === "John 1:1" && greek) {
      languages.push({
        label: "Greek, Textus Receptus (Stephanus 1550), public domain, unaccented. Not the English verse.",
        text: greek,
      });
    }
    if (top === "Genesis 1:1" && hebrew) {
      languages.push({
        label: "Hebrew, Westminster Leningrad Codex. Free to copy with attribution to the Westminster Hebrew Institute. Not the English verse.",
        text: hebrew,
      });
    }
    const links = crossReferences
      .filter((link) => link.from === top)
      .map((link) => ({ to: link.to, note: link.note }));
    return { answer, languages, links };
  });
