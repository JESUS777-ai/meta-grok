# Pull request (not opened)

Title: Add the meta-grok-scripture skill for Grok Build review

This body is ready to paste. No pull request was opened. GitHub is not authenticated from this environment, and this process cannot push to `xai-org/plugin-marketplace`.

## Scope

Grok Build catalog only. Not Grok.com Chat. Not a global rollout. Acceptance is not implied.

## Change

Copy this directory to `external_plugins/meta-grok-scripture`.

Do not add a `source: url` marketplace entry until a public repository URL and a full 40-character SHA exist. The catalog validator rejects a URL with an empty SHA. That was reproduced on a temporary clone on 2026-11-29.

On that same clone, a local-path entry passed `python3 scripts/validate-catalog.py`, and `python3 scripts/generate-plugin-index.py` indexed the `scripture` skill. The official catalog was not edited.

## Behavior

Quote stored World English Bible text. Show Greek or Hebrew only from a named file. Do not invent a verse. Do not claim that a machine speaks for God. Do not describe the skill as a grok.com feature.

No dependencies. No permissions. No MCP server. The corpus is not vendored here.

## Tests

- `grokComInstall` is false.
- Submitted, accepted, deployed, and globally available are false.
- The local pin resolves to a commit that contains the manifest.

## Reviewers

Marketplace code owners.
