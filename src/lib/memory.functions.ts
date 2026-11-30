import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { isPublicCell } from "@/lib/memory-access";

export type MemoryCell = {
  key: string;
  value: string;
  author: string;
  revision: number;
  updatedAt: string;
};

export type ExperimentRun = {
  id: number;
  kind: string;
  seed: number;
  summary: string;
  createdAt: string;
};

export type Board = {
  store: "preview" | "hosted";
  cells: MemoryCell[];
  runs: ExperimentRun[];
};

const cellInput = z
  .object({
    key: z.string().regex(/^[a-z][a-z0-9-]{1,40}$/),
    value: z.string().trim().min(1).max(500),
    author: z.string().regex(/^[a-z][a-z0-9-]{1,24}$/),
  })
  .refine((value) => !value.value.includes("@"), {
    message: "Do not put an email address on the public board.",
  });

const runInput = z.object({
  kind: z.enum(["study", "weights"]),
  seed: z.number().int().min(0).max(1_000_000),
  summary: z.string().trim().min(1).max(300),
  metricsJson: z.string().max(4000),
});

type CellRow = {
  cell_key: string;
  value: string;
  author: string;
  revision: number;
  updated_at: string;
};

type RunRow = {
  id: number;
  kind: string;
  seed: number;
  summary: string;
  created_at: string;
};

function mapCell(row: CellRow): MemoryCell {
  return {
    key: row.cell_key,
    value: row.value,
    author: row.author,
    revision: Number(row.revision),
    updatedAt: row.updated_at,
  };
}

export const getBoard = createServerFn({ method: "GET" }).handler(async (): Promise<Board> => {
  const { getSql, dbSource } = await import("@/lib/db");
  const sql = await getSql();
  const cells = await sql<CellRow>`
    select cell_key, value, author, revision, updated_at::text as updated_at
    from memory_cells
    order by cell_key asc
  `;
  const runs = await sql<RunRow>`
    select id, kind, seed, summary, created_at::text as created_at
    from experiment_runs
    order by id desc
    limit 12
  `;
  return {
    store: dbSource === "neon" ? "hosted" : "preview",
    cells: cells.map(mapCell).filter((cell) => isPublicCell(cell.key)),
    runs: runs.map((row) => ({
      id: Number(row.id),
      kind: row.kind,
      seed: Number(row.seed),
      summary: row.summary,
      createdAt: row.created_at,
    })),
  };
});

const BOARD_CLOSED = "The public board is read-only. Visitors cannot add or overwrite notes.";

export const putCell = createServerFn({ method: "POST" })
  .validator((input: unknown) => cellInput.parse(input))
  .handler(async (): Promise<{ ok: false; error: string }> => {
    return { ok: false, error: BOARD_CLOSED };
  });

export const recordRun = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const data = runInput.parse(input);
    JSON.parse(data.metricsJson);
    return data;
  })
  .handler(async (): Promise<{ ok: false; error: string }> => {
    return { ok: false, error: BOARD_CLOSED };
  });
