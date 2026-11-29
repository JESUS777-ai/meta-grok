# meta-grok-scripture

A Grok Build skill. It tells a session to quote the World English Bible, which is public domain, and to say when a passage is missing.

This directory is a review package. It is not listed in the xAI plugin marketplace. It is not installed in Grok Build. It is not part of Grok.com Chat. It is not available to every Grok user. It has not been pushed.

## States

| State | Now |
|---|---|
| Prepared for review | Yes |
| Owner approved a push or a pull request | No |
| Submitted to the marketplace | No |
| Accepted by a code owner | No |
| Deployed | No |
| Globally available | No |

Submitted, accepted, deployed, and globally available stay no until the external platform confirms them. A local commit is not confirmation. Nothing will be pushed without the account owner's approval.

## What the skill actually says

The skill file is `skills/scripture/SKILL.md`. It instructs a session to:

- Quote the World English Bible only from stored text, with the reference.
- Show Greek or Hebrew only from a named source file.
- Leave Aramaic unstated until a named file exists.
- Not invent a verse.
- Not claim that a machine speaks for God.
- Not describe this skill as a grok.com feature.

It does not search a corpus by itself. It has no code, no server, and no copy of the verses. The measured verse files stay in the application. Copying this directory does not copy them.

Hebrew in that application is the Westminster Leningrad Codex text, which is free to copy with attribution to [tanach.us](https://tanach.us/). It is not covered by this directory's MIT license, and it is not in this directory.

## Dependencies

None.

## Permissions

None. No credential, no filesystem grant, and no Grok.com Chat access. The manifest field `grokComInstall` is false.

## Recorded commits

These were checked locally. They are not marketplace pins.

| Commit | What it contains |
|---|---|
| `0c9f1296348c15c785ea9005b23fb66ea736eb38` | The first manifest, catalog draft, pull-request body, and skill. No README. |
| `9a00ecab4e05e71080fc20845a8aa762b82b0073` | Those files plus this README's first version, the license, and the state files. |

A marketplace pin has to be the full commit SHA of a public repository. Grok Build checks that the cloned `HEAD` matches it. No public URL exists.

## Public repository

The public root is this directory only. Publish these files:

- `.grok-plugin/plugin.json`
- `skills/scripture/SKILL.md`
- `README.md`
- `LICENSE`
- `PULL_REQUEST.md`
- `STATES.json`
- `VALIDATION.json`
- `PIN.json`
- `CATALOG-ENTRY.json`
- `AUDIT.md`

Do not add the application, its verse files, its database, or its environment to that repository. There is no git remote, and GitHub is not authenticated.

## Marketplace submission

Required by [xai-org/plugin-marketplace](https://github.com/xai-org/plugin-marketplace), and not done:

1. The account owner approves the push.
2. This directory is on a public git URL.
3. A marketplace entry uses that URL and a 40-character `sha` from `git ls-remote <url> HEAD`.
4. In a checkout of the marketplace repository:

```bash
python3 scripts/generate-plugin-index.py
python3 scripts/validate-catalog.py
```

5. A pull request. CI runs the validator. A code owner has to approve it.

A URL with an empty `sha` is rejected. That was reproduced on a temporary clone. A local-path copy passed both commands and the index recorded the `scripture` skill. The official catalog was not changed.

## Grok.com Chat

Chat integration is a separate proposal. It needs an xAI product and serving interface that was not found. This skill does not create it. Memory for Chat would have to be per person, visible, and deletable. This application's shared board must not be reused as that memory.

## License

MIT for the files in this directory. See `LICENSE`. The MIT grant does not include verse files that are stored elsewhere.
