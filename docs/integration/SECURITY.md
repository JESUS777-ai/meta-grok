# Security assessment

This describes the application. It does not assess xAI's infrastructure.

| Item | What was checked | Limit |
|---|---|---|
| Scripture | Verses come from stored files. Missing chapters stay missing. | The English file was checksummed, not re-downloaded, so that translation is not marked verified against a new download. |
| MCP | Fail closed without `MCP_BEARER`. Rate limit 30 per minute per IP. One tool. | No public host. The in-memory limiter resets when the process restarts. |
| Board | Reads return three public keys. Writes are rejected. | Other rows may still exist in the database. They are not encrypted by this app and were not deleted. |
| Corrections | Stored with `localStorage` and marked not transmitted. | Any script on this origin can read that browser store. |
| Secrets | `env.example` has empty values. The bearer is not in the client bundle's connector steps. | A host that logs request headers could still capture a presented token. This app does not print it. |
| Accounts | There is no account-scoped memory table. | Cross-account tests use synthetic owners. They do not prove a hosted database isolates tenants. |

No production credential is present. None should be added to the repository.
