# Database, backup, and rollback

## Initialization

`migrations/0002_global_light.sql` creates `memory_cells` and `experiment_runs` and inserts three public notices: `boundary`, `covenant`, and `generation`.

`migrations/auth/0001_auth.sql` is not applied by a directory listing of `migrations/`. Sign-in is off, so that file stays where it is.

`scripts/migrate.mjs` applies pending root SQL files once, each in a transaction, and records the basename in `_migrations`. Running it again does not reapply a recorded file. With no `DATABASE_URL`, the command exits 0 and the preview database applies the same root files on startup.

## What the board stores

The public page returns only the three notice keys. Other keys are not served. Writes through the app are closed. Correction notes stay in the visitor's browser.

## Backup

There is no backup job in this repository. If you set `DATABASE_URL`, the database operator must take backups. This app cannot snapshot a host it does not administer.

## Recovery

Restore the operator's backup, then run `npm run db:migrate`. Already recorded files are skipped. Do not edit a migration that has been applied; add a new file.

## Rollback

There is no down migration. Rollback is restoring a backup, or redeploying the previous application commit. A previous commit will not delete rows created by `0002`.

## Missing for a public host

- A verified HTTPS hostname.
- A secret store for `MCP_BEARER`.
- A backup owner for `DATABASE_URL`, if a hosted database is used.
- No marketplace submission and no Grok production credential.
