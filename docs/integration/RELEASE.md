# Release plan

| Step | State |
|---|---|
| Local tests, typecheck, and build | Recorded for the baseline commit. Re-run after this documentation. |
| Plugin files present and honest | Yes. `STATES.json` says not submitted. |
| Owner approves a public repository | Not approved. |
| Marketplace pull request | Do not open. |
| HTTPS host and `MCP_BEARER` in a secret store | Not available. `/api/mcp` stays closed. |
| xAI review of the proposal | Not requested by this process. |
| Grok production rollout | Not possible from here. |

Rollback of the application is redeploying the previous commit. Database rollback is an operator backup, as `OPERATIONS.md` says.
