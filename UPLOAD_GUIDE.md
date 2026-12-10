# Upload guide — K-Learn Hub V2

1. Download and extract the update ZIP. It contains the full previous update plus V2 changes, not the entire original repository.
2. Open the existing Group 7 repository locally using GitHub Desktop. Pull latest changes first. Copy the extracted files into the repository root and preserve subfolders. Review any conflicts with teammates before replacing files. Do not delete the original project folder or upload the ZIP itself.
3. Commit and push to `main` if permitted (otherwise open a pull request). Verify `README.md`, `demo/index.html`, `demo/content.mjs`, and `.github/workflows/pages.yml` appear in GitHub.
4. Settings → Pages → Source: GitHub Actions. Actions → Deploy K-Learn Hub demo → Run workflow → main. If Pages already works, pushing demo files should trigger a new deployment automatically.
5. Open the URL shown in Settings → Pages. Hard refresh if cached. Use Reset demo data only if you are willing to erase local sample changes. No real data should be used.
6. Run the walkthrough in README and verify each action. Review the Actions test results. If permissions prevent deployment, ask the repository administrator.

The full-project ZIP is a backup snapshot, not the recommended upload when teammates have made newer commits.
