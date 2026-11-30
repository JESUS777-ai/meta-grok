# Incident

`GET /api/health` returns JSON. `ok: true` means this process is up, board writes are closed, and no public MCP URL is configured. It does not mean Grok is integrated.

If `ok` is false or the request fails:

1. Read the JSON. Do not paste `MCP_BEARER` or database URLs into the note.
2. Roll back by deploying the previous commit. There is no down migration. Restore a database backup if a hosted database was changed.
3. Run `npm run release:check` before the next deploy.

No public host is configured, so there is no external pager.
