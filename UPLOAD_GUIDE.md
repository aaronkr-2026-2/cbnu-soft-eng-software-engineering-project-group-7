# Updating the existing Group 7 repository

Baseline verified on GitHub: `5756f46f8c0e1fb4d01d62af7515c291bf8f6388` (main). Do not create another repository or upload archives instead of their extracted contents.

Repository: https://github.com/aaronkr-2026-2/cbnu-soft-eng-software-engineering-project-group-7

## Recommended: apply the update patch

In a clean local clone (Git installed), use:
```sh
git switch main
git pull --ff-only
git switch -c klearn-professional-final
git apply --check /path/to/K-Learn_Update.patch
git apply /path/to/K-Learn_Update.patch
git add -A
git status
git commit -m "Improve K-Learn workspace, API security and final documentation"
git push -u origin klearn-professional-final
```
Use your real downloaded patch path. If `git apply --check` fails, stop and review differences rather than force applying. Open a PR into main, review/test, and merge when team-approved. Existing Git history remains intact.

## Alternative: copy the ZIP source

Extract `K-Learn_Professional_Final.zip`. Copy the files inside its top-level repo folder into a clean existing local clone, preserving hidden .github files and folder structure. The old root lint.yml/tests.yml workflows are superseded by ci.yml; delete them, and delete the old lowercase personas.md/stories.md names if not already renamed. Do not delete .git or historical files. Check `git status`, test, commit and push on a feature branch.

## Final GitHub checks

1. Actions → K-Learn CI: verify new revision succeeds on main.
2. Settings → Pages: keep GitHub Actions as source. Actions → Deploy K-Learn Hub demo → Run workflow.
3. Visit https://aaronkr-2026-2.github.io/cbnu-soft-eng-software-engineering-project-group-7/ and verify the new green workspace appears.
4. Confirm all team members have commits, and the peer-reviewed PR link if required.
5. Never commit .env, .dev.vars, dependencies, generated builds or local DB files.

The existing Pages deployment and historical commits were verified; the updated code has not been remotely committed or redeployed.
