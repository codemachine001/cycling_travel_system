# Contributing / 貢獻方式

## Branching policy（強制）

**Never commit or push directly to `main`.**

| Who | Must do |
| --- | --- |
| Owner | Work on a feature/docs branch → open Pull Request → review → merge to `main` |
| Wan + Meta Muse | Same: create/update a branch → PR (or ask Owner to open PR). Do **not** push to `main` |
| Muse Code / Desktop AI / any agent | Same: create a branch before any edit; never commit on `main` |

### How

```bash
git checkout main
git pull
git checkout -b <type>/<short-description>
# edit…
git add -A
git commit -m "…"
git push -u origin HEAD
# then open a Pull Request into main
```

### Branch name examples

- `docs/phase-1-checklist-tweaks`
- `feat/route-list-api`
- `content/sz-bay-trail`
- `fix/seed-upsert-slug`

### `main` is protected by process

- `main` = release / deployable line only  
- All changes land via **Pull Request**  
- Owner merges (Wan does not merge unless Owner explicitly grants and asks)

If GitHub Branch Protection is enabled on `main`, direct pushes will be rejected. Enable it under:  
**Repo → Settings → Branches → Branch protection rules → `main`**  
(require PR before merging; optionally require 1 review).

## Related

- Agent rules: `AGENTS.md`
- Handoff: `handoff.md`
- Wan checkout: `docs/runbooks/checkout-from-github-for-wan.md`
- Muse content: `docs/runbooks/muse-content-workflow.md`
