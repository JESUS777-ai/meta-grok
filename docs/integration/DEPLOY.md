# Deployment

No public site and no Git remote exist. `http://127.0.0.1:8080` is a preview.

## GitHub

Tried once. The CLI returned:

`You are not logged into any GitHub hosts. To log in, run: gh auth login`

That is missing authentication. It is not a permissions, network, or repository-name error. Do not retry until an account is logged in.

## Other Git hosts

GitLab, Codeberg, and Bitbucket have no CLI and no token in this environment. None is authorized.

## Host that matches this app

The production build uses the Nitro Vercel preset and writes `.vercel/output`. Vercel CLI 56.1.0 is installed. `vercel whoami` returned: `No existing credentials found.` `vercel login` was not run, because that would start an account flow and might ask for a plan.

Render, Railway, Fly.io, and Cloudflare have no CLI and no token here.

## What the owner does once

On the account that should own the site, run `vercel login` and use a plan that is already paid for or free. Do not start a new paid plan from this process. Then say to deploy. The deploy does not require a Git host.

Expected checks after a real HTTPS URL exists: `GET /api/health` returns `deployment` `not-public` until that flag is intentionally changed, `/scripture` quotes stored text, and `POST /api/mcp` without a bearer returns 401. Set `MCP_BEARER` in the host's secret store, not in Git.

## Rollback

Redeploy the previous commit. If `DATABASE_URL` was set, restore that database's backup. There is no down migration.
