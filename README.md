# seahawks
Repo where I build little Seahawks stuff for myself and kids

## Playoff picture

An interactive NFC bracket for Weeks 17 and 18 of the 2026 NFL season. Pick winners and the seeds and matchups change.

Site: https://anivijay.github.io/seahawks/

- `site/index.html`: the page, including the tiebreaker logic
- `site/results.json`: saved scores
- `site/feed.mjs`: turns the score feed into `results.json` entries
- `scripts/update.mjs`: refreshes the scores (`node scripts/update.mjs --force`)
- `scripts/test.mjs`: tests (`node scripts/test.mjs`)
- `.github/workflows/site.yml`: refreshes scores around games and deploys to GitHub Pages

Scores come from an unofficial ESPN feed that can change without notice. This is a fan project, not affiliated with the NFL or the Seahawks.
