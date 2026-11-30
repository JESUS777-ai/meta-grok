# Integration matrix

Nothing in this table is operational inside Grok. Success still requires evidence from the destination, not a local commit.

| Experience | Route that would count | What exists | Missing | Approval | Evidence that would count |
|---|---|---|---|---|---|
| Grok.com Chat | A product tool inside Chat | Caller-supplied `quote_scripture` on the public API for whoever holds a key | Serving change | xAI product | A build that a third party can see in Chat without pasting a key |
| Grok Build | Marketplace pull request, public SHA, code-owner review | `packages/meta-grok-plugin/`, not submitted | Owner approval, public repository, review | Marketplace code owner | Merged catalog entry |
| Grok mobile | An xAI mobile release | A phone browser can open this site | An install interface | xAI mobile | The Grok app shows the tool |
| Grok web | A change on grok.com | This separate site | Access to that site | xAI web | grok.com serves it |
| Grok API | A default tool for every API caller | Function-calling shape for one caller | A serving default | xAI API | Other customers receive the tool without attaching it |
| Future experiences | A published contract | A closed adapter | The contract | xAI | The published interface and a verified call |

A marketplace listing would not be Chat. An individual MCP connector would not be every user.
