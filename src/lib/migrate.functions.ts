import { createServerFn } from "@tanstack/react-start";

export const runMigrationBenchmark = createServerFn({ method: "POST" }).handler(
  async (): Promise<{ ok: false; error: string }> => {
    return {
      ok: false,
      error: "Stored comparison scores are not public memory. This button does not read them or call the model.",
    };
  },
);