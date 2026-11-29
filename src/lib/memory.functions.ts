import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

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
    cells: cells.map(mapCell),
    runs: runs.map((row) => ({
      id: Number(row.id),
      kind: row.kind,
      seed: Number(row.seed),
      summary: row.summary,
      createdAt: row.created_at,
    })),
  };
});

export const putCell = createServerFn({ method: "POST" })
  .validator((input: unknown) => cellInput.parse(input))
  .handler(async ({ data }): Promise<{ ok: true; cell: MemoryCell } | { ok: false; error: string }> => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const existing = await sql<{ cell_key: string }>`
      select cell_key from memory_cells where cell_key = ${data.key}
    `;
    if (existing.length === 0) {
      const count = await sql<{ n: number }>`select count(*) as n from memory_cells`;
      if (Number(count[0]?.n ?? 0) >= 40) {
        return {
          ok: false,
          error: "The board is full for new labels. Existing labels can still be revised.",
        };
      }
    }
    const rows = await sql<CellRow>`
      insert into memory_cells (cell_key, value, author, revision)
      values (${data.key}, ${data.value}, ${data.author}, 1)
      on conflict (cell_key) do update
        set value = excluded.value,
            author = excluded.author,
            revision = memory_cells.revision + 1,
            updated_at = now()
      returning cell_key, value, author, revision, updated_at::text as updated_at
    `;
    return { ok: true, cell: mapCell(rows[0]) };
  });

export const recordRun = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const data = runInput.parse(input);
    JSON.parse(data.metricsJson);
    return data;
  })
  .handler(async ({ data }): Promise<{ ok: true } | { ok: false; error: string }> => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const count = await sql<{ n: number }>`select count(*) as n from experiment_runs`;
    if (Number(count[0]?.n ?? 0) >= 80) {
      return {
        ok: false,
        error: "The public log is full. Older rows are kept; this app does not delete them.",
      };
    }
    await sql`
      insert into experiment_runs (kind, seed, summary, metrics_json)
      values (${data.kind}, ${data.seed}, ${data.summary}, ${data.metricsJson})
    `;
    return { ok: true };
  });
