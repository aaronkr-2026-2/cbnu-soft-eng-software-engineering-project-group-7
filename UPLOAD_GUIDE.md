# GitHub update guide — Group 7
Repository inferred from issue links: https://github.com/aaronkr-2026-2/cbnu-soft-eng-software-engineering-project-group-7
1. Extract the update ZIP. Merge its contents into a local clone/download of the repository root, retaining unchanged files. Do not upload ZIP itself or a containing folder. Include hidden .github files.
2. With GitHub Desktop or Git, commit and push (or open a PR if main is protected). Suggested commit: Add Pages demo, booking safeguards, regression tests and engineering docs.
3. In repository Settings → Pages → Build and deployment → Source choose GitHub Actions. Admin/maintainer rights and organization policy are required. Go to Actions → Deploy K-Learn Hub demo → Run workflow → main, if not automatically triggered.
4. Confirm green deployment and copy the actual URL from Settings → Pages. Expected default URL if allowed: https://aaronkr-2026-2.github.io/cbnu-soft-eng-software-engineering-project-group-7/ . Not yet live-verified.
5. Test the site with fictional names and example.com email only. Browser data does not sync. Do not publish real data.
6. If Pages is unavailable due to Classroom repository settings, ask instructor/admin to enable it or publish demo folder in a separate allowed personal repository; do not change class repo visibility without permission.
7. For local demo: from repo root run `python -m http.server 8000 --directory demo` and open http://localhost:8000 . Do not double-click index.html because ES modules may be blocked under file://.
8. Run `node --test tests/demo.test.mjs` and `python tests/test_sql.py`. For original backend, apply the SQL guard to the appropriate D1 database using your actual migration process; do not run it on production without backup/review. SQL file is manual migration, not registered in Drizzle journal. Full-stack hosting and auth are pending.
9. Check instructor's actual checklist, obtain real peer feedback and interview, confirm CI and deployment, add actual links and team license decision.
