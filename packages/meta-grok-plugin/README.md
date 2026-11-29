# meta-grok-scripture

A Grok Build skill that tells a session to quote stored public-domain Bible text and to say when a passage is missing.

This directory is a review package. It is not listed in the xAI plugin marketplace. It is not installed in Grok Build. It is not part of Grok.com Chat. It is not available to every Grok user.

## States

| State | Now |
|---|---|
| Prepared for review | Yes |
| Submitted to the marketplace | No |
| Accepted by a code owner | No |
| Deployed | No |
| Globally available | No |

Those last four stay no until the external platform confirms them. A local commit pin is not confirmation.

## What a session is told to do

- Quote the World English Bible only when the words are already in that corpus, and give the reference.
- Show Greek or Hebrew only from a named source file.
- Say when Aramaic or any other missing passage is not in the files.
- Do not invent a verse.
- Do not claim that a machine speaks for God.
- Do not describe this skill as a grok.com feature.

The verses themselves are not in this directory. They stay in the application that measured them. Copying this skill does not copy the corpus.

## Dependencies

None. There is no package install, no MCP server, and no network call inside the skill.

## Permissions

None. The skill does not ask for a credential, a filesystem grant, or access to Grok.com Chat. `grokComInstall` in the manifest is false.

## Local commit

`0c9f1296348c15c785ea9005b23fb66ea736eb38` contains the first plugin manifest and skill. A later local commit may contain this README. Neither value is a marketplace pin. A marketplace pin has to be the full commit SHA of a public repository, and Grok Build checks that the cloned `HEAD` matches it.

## Installation

There is no catalog install, because this plugin is not in the catalog.

To review the files, read `.grok-plugin/plugin.json` and `skills/scripture/SKILL.md`.

A listing would be a separate change in [xai-org/plugin-marketplace](https://github.com/xai-org/plugin-marketplace), and only after all of the following exist:

1. A public git URL for this directory.
2. A marketplace entry whose `source.sha` is the full 40-character commit from `git ls-remote <url> HEAD`.
3. In a checkout of that marketplace repository:

```bash
python3 scripts/generate-plugin-index.py
python3 scripts/validate-catalog.py
```

4. A pull request. CI runs the validator. A code owner has to approve it.

An entry with a URL and an empty `sha` is rejected. That rejection was reproduced on a temporary local clone. The same clone accepted a local-path entry and indexed the `scripture` skill. Nothing was pushed.

## Grok.com Chat

Chat integration is a different request. It needs an xAI product and serving interface that was not found. This skill does not create that interface. The Chat proposal stays separate: per-person memory would have to be visible and deletable, and this website's shared board must not be reused as Grok memory.

## License

MIT. See `LICENSE`.
