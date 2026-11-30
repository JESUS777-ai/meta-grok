# Environment

Values below are names only. None of them grants access to xAI production.

| Name | Required | Effect |
|---|---|---|
| `DATABASE_URL` | No | Postgres connection for `npm run db:migrate`. Unset or blank: skip, and the preview uses an embedded database. |
| `MCP_BEARER` | No | Server-only token for `/api/mcp`. Unset, or shorter than 16 characters: every caller gets HTTP 401. |
| `VITE_AUTH_ENABLED` | No | This app ships with auth off. Turning it on with `DATABASE_URL` set requires the auth schema. Do not enable it for the Scripture connector. |

Platform variables such as `GROK_PROJECT_ID` and `GROK_CONNECTOR_ACCESS_TOKEN` belong to the Grok Build host. This package does not set them and does not print them.

Do not put `MCP_BEARER` in a `VITE_` variable, a page, a log line, or this document.
