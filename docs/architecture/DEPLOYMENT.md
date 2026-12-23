# Deployment (Week 7)

## Mode A: static GitHub Pages demo

The Pages workflow publishes the full learning demo in root `demo/` (native HTML/CSS/JS with fictional local state). A separate React scheduling preview is available in project/. It does not host the API, D1 or any student account system.

1. Push this complete repository update to the existing classroom repository (not a new repository).
2. In Settings → Pages, select **GitHub Actions** under Build and deployment. The repository must support Pages according to its account/organization plan and permissions.
3. In Actions, select **Deploy K-Learn demo to GitHub Pages** → Run workflow (or push to main after enabling Pages).
4. Wait for build and deploy jobs to succeed; open the environment's page URL.
5. Test Student → Teacher → Create draft → publish → Student → register → roster. Reload and confirm demo data persists. Copy the verified page URL into the root README and this document.

**Existing live link (verified 23 Dec 2026):** [K-Learn Hub on GitHub Pages](https://aaronkr-2026-2.github.io/cbnu-soft-eng-software-engineering-project-group-7/). The upgraded revision is not deployed yet; the team must push and verify the updated site.

## Mode B: server-backed app

Run locally as described in [Run](../guides/RUN.md). For a remotely hosted version, the team must provision a Cloudflare Worker and D1 database, configure the binding `DB`, apply the schema migration, and configure the private `KLEARN_TEACHER_KEY`. The build output's placeholder/local database identifier is not valid for an actual remote database. The generated `dist/server/wrangler.json` must be adapted to the authorized deployment account and real D1 ID; do not commit secrets. Verify HTTPS and access control. See [Security](../audits/SECURITY.md) before using actual personal data.

A successful local build does not prove remote deployment. No Cloudflare production deployment is claimed.
