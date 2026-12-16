# Source code ownership and portability

## Principle

The canonical source code for the cycling app should live in this Git repository, not only inside Muse. Muse is one possible editor/hosting runtime; the project must remain maintainable by the owner, collaborators, or another AI coding tool.

## Current state

- The Muse personal app and share version are working prototypes/hosted versions.
- The static share version can be exported as a single self-contained HTML file with inline CSS/JavaScript and inlined assets.
- That exported HTML is a snapshot/reference, not the ideal long-term editable source: bundled or generated code is harder to review, test, and refactor.
- The interactive personal version also has server-side actions and stored data inside Muse; that internal source/data layer is not treated as the portable canonical codebase.

## Target canonical stack

- Language: TypeScript
- Frontend: web app source under `src/`
- Route and POI data: structured data files under `data/`
- GPX/TCX/KML export logic: reusable modules under `src/`
- Documentation: `docs/`
- Hosting: undecided; keep the app portable so it can move between GitHub Pages, Cloudflare Pages, Vercel, or a VPS.

## Migration plan

1. Connect GitHub and create the private repository.
2. Push this project skeleton and documentation.
3. Add the exported static HTML only as a reference snapshot if needed, clearly labelled as generated output.
4. Refactor the cycling app into readable TypeScript modules: routing, map display, food/check-in POIs, favourites, and GPX/TCX/KML export.
5. Keep route data separate from UI code so collaborators can edit routes without touching app logic.
6. Decide hosting only after the portable source structure is in place.
