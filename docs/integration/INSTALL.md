# Installation

This is the application at commit `d9c81d33f1d732d3a12f366fe13ddd334b90f86f`, plus later documentation commits. It is not a Grok install.

## Runtime

- Node.js able to run the locked npm dependencies.
- `npm ci` from the lockfile. Do not invent versions.
- No API key is required for Scripture lookup. The verses are files in the repository.

## Commands

```bash
npm ci
npm test
npm run typecheck
npm run build
npm run dev
```

`npm run dev` listens on port 8080. `npm run build` also runs `npm run db:migrate`.

## Plugin package

The review package is `packages/meta-grok-plugin/`. It has no runtime dependencies. Copying it does not copy the verse files and does not register it with Grok Build. See that directory's README. Do not open a marketplace pull request unless the repository owner approves it.
