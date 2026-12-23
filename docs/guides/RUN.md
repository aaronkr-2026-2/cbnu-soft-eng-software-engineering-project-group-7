# Run guide (Week 12)

## Full learning demo (recommended)

From the repository root, run `python -m http.server 8000 --directory demo`, then open http://localhost:8000. No Node or database setup is required for this mode.

## React scheduling / API requirements

Node 24 recommended, pnpm 11.25.0, Git and Internet access to install locked dependencies. From the repository root:

```sh
npm install -g pnpm@11.25.0
cd project
pnpm install --frozen-lockfile
```

### React scheduling preview (separate sample data)

```sh
pnpm demo
```

Open the printed localhost URL. Alternatively, `pnpm demo:build` then `pnpm demo:preview`. The demo uses sample data stored in the browser; use fictional learner details. It is not a shared server. To reset, use the sidebar's Reset demo data action.

### Server-backed mode with local D1 (fresh database)

```sh
pnpm build
pnpm exec wrangler d1 execute DB --config dist/server/wrangler.json --local --persist-to .wrangler/state --file drizzle/0000_aberrant_ultimatum.sql
pnpm exec wrangler d1 execute DB --config dist/server/wrangler.json --local --persist-to .wrangler/state --file drizzle/0001_registration_guard.sql
pnpm exec wrangler d1 execute DB --config dist/server/wrangler.json --local --persist-to .wrangler/state --file drizzle/0002_capacity_update_guard.sql
```

Apply all three in order for a fresh local database. Do not rerun the initial table migration on an initialized database; the two trigger migrations are idempotent. Create `dist/server/.dev.vars` with:

```
KLEARN_TEACHER_KEY=replace-this-with-a-private-long-random-key
```

Use a private random secret of at least 16 characters; a rebuild may clear the file, so restore it afterward. The file is ignored by Git and must never be uploaded. Start the built Worker:

```sh
pnpm start --port 8787
```

Open http://127.0.0.1:8787. Student view is public. Teacher view asks for the key. There are no initial classes; create and publish a future class through Teacher mode. Stop with Ctrl+C. Local database state persists under `.wrangler/state`.

## Commands

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm demo:build
pnpm build
```

Troubleshooting:
- Dependencies: verify Node and pnpm versions and use the committed lockfile.
- No demo rows: reset sample data in the sidebar.
- API class list unavailable: ensure initial D1 migration was applied to the same persistence path.
- Teacher rejected: create the local key file **after** build, restart the Worker, enter the exact key.
- Pages missing: enable GitHub Actions as Pages source and inspect workflow logs.
- Server or port occupied: choose another port; adjust smoke-test URL accordingly.

[API reference](../api/README.md) · [Testing](TESTING.md) · [Deployment](../architecture/DEPLOYMENT.md)
