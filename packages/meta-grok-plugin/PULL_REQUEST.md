# Pull request (not opened)

Title: Add the meta-grok-scripture skill for Grok Build review

This file is the body a person could paste into a pull request on `xai-org/plugin-marketplace`. No pull request was opened. This process has no permission to push to that repository.

## Scope

Grok Build catalog only.

This request does not install a tool in Grok.com Chat, does not change Grok serving, and does not grant the skill to every Grok user. A merged listing would still not be that rollout.

## Proposed change

Copy `packages/meta-grok-plugin` to `external_plugins/meta-grok-scripture`.

Do not add a `marketplace.json` remote entry until all of these exist:

- a public git URL
- a full 40-character commit SHA of that public repository
- code-owner review

The local commit recorded beside this package is not that SHA.

## Behavior

The skill tells the session to quote the stored World English Bible, to show Greek or Hebrew only from a named file, and to say when a passage is missing. It forbids inventing a verse and forbids claiming that a machine speaks for God.

## Tests already run here

- The manifest sets `grokComInstall` to false.
- The catalog source SHA is empty.
- The stage check refuses to mark production or global rollout complete.

## Reviewers

Marketplace code owners. Their approval is not implied by this document.
