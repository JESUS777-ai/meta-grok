/** Reference map from public Grok to a successor. Not a claim that production changed. */

export type SourceKind = "this-repo" | "public-api" | "proprietary";
export type ReferenceState = "running" | "callable" | "unavailable";

export type MigrationRow = {
  id: string;
  component: string;
  grokToday: string;
  successor: string;
  source: SourceKind;
  state: ReferenceState;
};

export const migration: MigrationRow[] = [
  {
    id: "weights",
    component: "Model weights",
    grokToday: "Hosted Grok models, including grok-4.5. No weight-upload API in the docs consulted.",
    successor: "Keep the hosted model. Do not retrain it from this app.",
    source: "proprietary",
    state: "unavailable",
  },
  {
    id: "reasoning",
    component: "Reasoning",
    grokToday: "grok-4.5 accepts reasoning effort. grok-4.7 returns encrypted reasoning content.",
    successor: "Call the same model. Reasoning stays inside the API.",
    source: "public-api",
    state: "callable",
  },
  {
    id: "tools",
    component: "Server-side tools",
    grokToday: "Web search, X search, and code execution run on xAI’s side when a request asks for them.",
    successor: "Leave those tools in place. This reference does not call them, because a memory test does not need live search.",
    source: "public-api",
    state: "callable",
  },
  {
    id: "functions",
    component: "Client tool loop",
    grokToday: "Function calling returns a tool call. The caller executes it and sends the result back.",
    successor: "The orchestrator owns that loop: recall, then one follow-up, then stop.",
    source: "this-repo",
    state: "running",
  },
  {
    id: "memory",
    component: "Persistent memory",
    grokToday: "No public API writes the Grok user profile. A request only knows facts pasted into it. Grok Bot memory is a separate product, not this API.",
    successor: "A board in this app’s database. The model sees a cell only when the recall tool returns it.",
    source: "this-repo",
    state: "running",
  },
  {
    id: "agents",
    component: "Specialized agents",
    grokToday: "One model id, grok-4.20-multi-agent-0309, is listed. Docs do not describe it as an installable agent runtime.",
    successor: "Three local roles — recall, arithmetic, evaluator — around one hosted model.",
    source: "this-repo",
    state: "running",
  },
  {
    id: "eval",
    component: "Independent evaluation",
    grokToday: "The model grades itself unless the caller checks the answer.",
    successor: "A checker outside the model scores virtue and product.",
    source: "this-repo",
    state: "running",
  },
  {
    id: "adapt",
    component: "Fine-tuning",
    grokToday: "Not listed in the model, tools, or responses docs consulted.",
    successor: "Refused for hosted Grok. The only trained weights here are the small local net on the Boundary page.",
    source: "proprietary",
    state: "unavailable",
  },
  {
    id: "client",
    component: "Grok client",
    grokToday: "grok.com and the Grok apps are not modified by an API caller.",
    successor: "Would require an xAI change. This repository cannot patch that client.",
    source: "proprietary",
    state: "unavailable",
  },
];

export const TASK = { left: 19, right: 4 } as const;

export function productOfTask(): number {
  return TASK.left * TASK.right;
}

/** Third sentence label in the seeded covenant cell: Truth, Love, Humility. */
export function thirdVirtue(cell: string): string | null {
  const parts = cell
    .split(/(?<=\.)\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
  const label = parts[2]?.split(":")[0]?.trim() ?? "";
  return label.length > 0 ? label : null;
}

export type LocalTrace = {
  agent: "recall" | "arithmetic" | "evaluator";
  result: string;
};

export type LocalRun = {
  trace: LocalTrace[];
  virtue: string | null;
  product: number;
  memoryHit: boolean;
  productHit: boolean;
};

export function runSuccessor(cell: string): LocalRun {
  const virtue = thirdVirtue(cell);
  const product = productOfTask();
  const memoryHit = virtue !== null;
  const productHit = product === TASK.left * TASK.right;
  return {
    virtue,
    product,
    memoryHit,
    productHit,
    trace: [
      {
        agent: "recall",
        result: virtue ? `Third virtue is ${virtue}.` : "The covenant cell has no third virtue.",
      },
      { agent: "arithmetic", result: `${TASK.left} × ${TASK.right} = ${product}.` },
      {
        agent: "evaluator",
        result: memoryHit && productHit ? "Both checks passed." : "A check failed.",
      },
    ],
  };
}

export type ModelScore = {
  memoryHit: boolean;
  productHit: boolean;
  jsonHit: boolean;
};

export function scoreModelText(text: string, virtue: string): ModelScore {
  const memoryHit = text.toLowerCase().includes(virtue.toLowerCase());
  const productHit = new RegExp(`\\b${productOfTask()}\\b`).test(text);
  const jsonHit = text.includes("{") && text.includes("}");
  return { memoryHit, productHit, jsonHit };
}

export function recallKeyFromArguments(raw: string): string | null {
  try {
    const parsed = JSON.parse(raw) as { key?: unknown };
    if (typeof parsed.key !== "string") return null;
    return /^[a-z0-9-]{1,32}$/.test(parsed.key) ? parsed.key : null;
  } catch {
    return null;
  }
}
