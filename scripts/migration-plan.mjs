// @ts-check
/**
 * Migration bookkeeping shared by the two appliers — `scripts/migrate.mjs`
 * (deploy, `readdir`) and `src/lib/db.ts` (preview and hosted, bundled SQL).
 *
 * Applied files are keyed by BASENAME, so the same file applies once no matter
 * which directory it is globbed from. That is what makes the auth schema safe to
 * copy from `migrations/auth/` into `migrations/` when an app turns sign-in on:
 * a database that already has `0001_auth.sql` will not re-run it.
 *
 * Neither applier descends into subdirectories, so `migrations/auth/*.sql` is
 * out of scope for both until it is copied up.
 */

/**
 * The `_migrations` key for a migration path (or bare filename).
 * @param {string} path
 * @returns {string}
 */
export function migrationName(path) {
  return path.split("/").pop() ?? path;
}

/**
 * @param {string} path
 * @returns {boolean}
 */
export function isMigrationFile(path) {
  return path.endsWith(".sql");
}

/**
 * Migrations in `paths` that are not yet in `applied`, in apply order.
 * Non-`.sql` entries (a `readdir` also yields `migrations/auth/`) are dropped.
 * @param {Iterable<string>} paths
 * @param {Iterable<string>} applied
 * @returns {Array<{ name: string, path: string }>}
 */
export function pendingMigrations(paths, applied) {
  const done = new Set(applied);
  return [...paths]
    .filter(isMigrationFile)
    .map((path) => ({ name: migrationName(path), path }))
    .sort((a, b) => a.name.localeCompare(b.name))
    .filter(({ name }) => !done.has(name));
}

/**
 * Statements in a migration file. Strings in this project do not contain semicolons.
 * @param {string} text
 * @returns {string[]}
 */
export function sqlStatements(text) {
  return text
    .split(/;\s*(?:\r?\n|$)/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0 && !part.startsWith("--"));
}

/**
 * A host that cannot be reached. A bad password or bad SQL is not this.
 * pg reports a connection timeout as a plain Error with no `code`.
 * @param {unknown} err
 * @returns {boolean}
 */
export function databaseUnreachable(err) {
  if (!err || typeof err !== "object") return false;
  if ("errors" in err && Array.isArray(err.errors) && err.errors.some((item) => databaseUnreachable(item))) {
    return true;
  }
  const code = "code" in err && typeof err.code === "string" ? err.code : "";
  if (
    ["ECONNREFUSED", "ENOTFOUND", "ETIMEDOUT", "EAI_AGAIN", "ECONNRESET", "ENETUNREACH", "EHOSTUNREACH"].includes(
      code,
    )
  ) {
    return true;
  }
  const message = "message" in err && typeof err.message === "string" ? err.message : "";
  return /connection timeout|Connection terminated|getaddrinfo|ECONNREFUSED|ENOTFOUND|ETIMEDOUT/i.test(message);
}
