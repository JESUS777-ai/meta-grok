# Meta-Grok

A local application that quotes stored Scripture, keeps study notes separate from the verse, and records that it is not installed in Grok.

This repository is not an xAI project. It is not endorsed by xAI. It does not change Grok.com, the Grok apps, or the Grok API for anyone else.

## Architecture

Visitors use this site. Scripture answers come from files in `src/lib/bible/`. The public board returns three notice keys and rejects writes. `GET /api/health` reports liveness and always says `deployment` is `not-public`. `POST /api/mcp` can quote Scripture only when the server has a bearer token. That path is not a public URL.

Grok production is outside this repository. Nothing here has a credential that can change it.

## Installation

Requires Node.js and npm.

```bash
npm ci
npm test
npm run typecheck
npm run build
npm run dev
```

`npm run dev` listens on port 8080. `npm run build` also runs the database migrator.

## Configuration

Copy `docs/integration/env.example` to a secret store. Do not commit filled values.

| Name | Required | Effect |
|---|---|---|
| `DATABASE_URL` | No | Postgres for `npm run db:migrate`. Unset: the preview database is used and the migrator skips. |
| `MCP_BEARER` | No | Server-only token for `/api/mcp`. Unset, or shorter than 16 characters: every caller gets HTTP 401. |
| `VITE_AUTH_ENABLED` | No | Ships off. Leave it off for the Scripture connector. |

Never put `MCP_BEARER` in a `VITE_` variable, a page, a log, or a commit.

## Security and privacy

- `.env`, attachments, `.grok/`, local database files, and screenshots are gitignored.
- Correction notes stay in the visitor's browser.
- The board is not memory for Grok users. Cross-account checks use synthetic owners.
- The MCP rate limit is 30 requests per IP per minute, in memory, and resets when the process restarts.
- `npm run release:check` fails if the plugin is marked submitted or a tracked file matches a secret pattern.
- This is not a penetration test. The four image files in history were not text-scanned.

Details: `docs/integration/SECURITY-REVIEW.md` and `docs/integration/SECURITY.md`.

## Scripture coverage

| Text | Coverage | Terms |
|---|---|---|
| World English Bible | Stored English verses, including John 3:16 | Public domain |
| Koine Greek | John 1 and John 2 | Public domain |
| Hebrew, Westminster Leningrad Codex | Genesis 1 and Genesis 2 | Free to copy with attribution to https://tanach.us/ |
| Aramaic | No file | Unavailable. The app must say so and must not invent a text. |

A study note is not a verse. A missing chapter is reported as missing.

## Testing

```bash
npm test
npm run typecheck
npm run release:check
```

`npm test` includes Scripture integrity, memory isolation, the MCP guard, and the health report.

## Deployment

There is no public host in this repository. `http://127.0.0.1:8080` is a preview, not a deployment.

A real deployment needs an authorized HTTPS host, a server-side `MCP_BEARER`, and a backup owner if `DATABASE_URL` is set. Apply root migrations only. `migrations/auth/` stays unapplied while sign-in is off. Rollback is the previous commit plus a database backup. See `docs/integration/OPERATIONS.md`.

## Integration status

| Surface | Status |
|---|---|
| This application | Local source only. Not a public website until a host is verified. |
| Grok Build plugin | `packages/meta-grok-plugin/`. Not submitted. |
| Grok.com Chat | Not installed. |
| Grok mobile | Not installed. |
| Grok web | Not installed. |
| Grok API | A caller may attach `quote_scripture` on their own key. That is not the default for every customer. |

`packages/meta-grok-plugin/STATES.json` keeps submitted, accepted, deployed, and globally available set to false.

## Contributing

Do not commit secrets, private board rows, or a filled `MCP_BEARER`. Do not claim an xAI approval, a marketplace listing, or a public URL in a commit. Run `npm test` and `npm run release:check` before proposing a change. Quote Scripture only from the stored files.

## License

The plugin directory is MIT. See `packages/meta-grok-plugin/LICENSE`.

The application `package.json` does not choose a license. Do not treat the whole repository as MIT. The Hebrew files are not MIT; attribute them to tanach.us. The English and Greek Scripture files are public domain.
