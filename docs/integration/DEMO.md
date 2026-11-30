# Demonstration

Local only.

1. `npm ci`
2. `npm test`
3. `npm run dev`
4. Open `/scripture` and search `For God so loved the world`. The verse must match the stored World English Bible line, and the note must say it is not Scripture.
5. Open `/memory`. Only the public notices appear. The page says writes are closed.
6. `curl -i -X POST http://127.0.0.1:8080/api/mcp` with no token. Expect HTTP 401.
7. Do not set a public URL. Do not add a Grok connector to this preview.

The plugin directory can be read at `packages/meta-grok-plugin/README.md`. Reading it does not install it.
