# Proposal for xAI review

This is a request for review. It is not an endorsement, an approval, or a deployment.

## Ask

Review whether a stored-Scripture quote tool should be offered inside Grok, separate from model-written commentary.

The local behavior is:

- Quote the World English Bible from files, with the reference and the source name.
- Show Greek or Hebrew only when that chapter's file is stored.
- Say when a chapter is missing. Do not invent it.
- Keep study notes labeled as notes.
- Refuse to present the output as a private message from God.

## Architecture

```mermaid
flowchart LR
  visitor[Visitor or one connector] --> app[This application]
  app --> files[Stored verse files]
  app --> board[Public notices only]
  grok[Grok production] -.->|no credential| app
```

Grok production is not in the path. The dashed line is the missing approval.

## Security

See `SECURITY.md`. Private correction notes are not sent. Non-public board keys are not served. The MCP token is server-only and the public URL is unset.

## Demonstration

See `DEMO.md`. Run it locally. Do not point a public Grok connector at the preview.

## Tests

Baseline `d9c81d33f1d732d3a12f366fe13ddd334b90f86f`: 198 script tests passed, 102 project tests passed, 0 failed. Typecheck and the production build are recorded in the commit that adds this file only after they were run.

## Release

See `RELEASE.md`. The next executable step is the repository owner's decision to publish a repository. This process will not push, submit, or deploy.
