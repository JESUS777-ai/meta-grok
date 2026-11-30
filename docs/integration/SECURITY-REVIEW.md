# Security review

Local review of commit `80d3925` and the secret-scan change. This is not an external audit and not a public deployment.

## Credential scan

`node scripts/secret-scan.mjs` reads files that `git ls-files` tracks. It reports pattern names only. Patterns: long `sk-` and `xai-` tokens, a Postgres URL that includes a password, a private-key block, and a non-empty `MCP_BEARER=`.

`.env` and `.env.*` are gitignored. `env.example` keeps `MCP_BEARER` empty. Attachments, `.project_id`, and `.grok/` are local and ignored so they are not part of a future public tree.

No tracked database dump, screenshot, or `.pglite` directory is in git.

## Memory and authentication

The public board returns three notice keys and rejects writes. Cross-account tests use synthetic owners. There is no account-scoped memory table. Auth ships off. The auth SQL file stays under `migrations/auth/` and is not applied.

## MCP

`/api/mcp` returns 401 unless the server has a bearer of at least 16 characters. That token is not in the client bundle or this document. There is no public URL.

## Not claimed

No penetration test was run. The in-memory rate limit resets when the process restarts. Verse files are not encrypted; they are public-domain or attributed texts. A hosted database, if one is added later, needs its own backup owner. This review does not authorize publication.
