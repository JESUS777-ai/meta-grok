# Scripture MCP

Public deployment is off. `MCP_REGISTRATION.externalUrl` is null. Do not give Grok this preview's address.

## Tool

`quote_scripture`

Input:

```json
{ "query": "string, trimmed, 2 to 200 characters" }
```

Output is JSON text:

```json
{
  "translation": "WEB",
  "license": "public-domain",
  "refused": false,
  "verses": [{ "ref": "John 3:16", "text": "stored World English Bible text" }],
  "note": "a study note, not the verse",
  "invitation": null
}
```

Extra fields, including a user id, are ignored. The tool does not read or write the board, correction notes, or session storage.

## Methods

JSON-RPC 2.0, `POST /api/mcp`.

| Method | Result |
|---|---|
| `initialize` | Server name and protocol version, after the bearer check. |
| `notifications/initialized` | HTTP 202, no body. |
| `tools/list` | Only `quote_scripture`. |
| `tools/call` | Runs the quote. |
| anything else | JSON-RPC error `-32601`. |
| `GET` | HTTP 405. |

A bad query returns `-32602`.

## Authentication and limits

Header: `Authorization: Bearer <MCP_BEARER>`.

| Condition | HTTP |
|---|---|
| Token unset or shorter than 16 characters | 401 |
| Missing or wrong bearer | 401 |
| More than 30 requests from one IP in 60 seconds | 429 |

Comparison of the token is length-checked and timing-safe. The token is not written to the response.
