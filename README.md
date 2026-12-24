# Cycling Travel System（單車旅行系統）

Website + API + AWS infra for leisure cycling routes.  
Phase 1 focus: **Shenzhen + Hong Kong**. Later: other China cities and countries.  
Native **iOS / Android** reserved under `apps/mobile` (not built in Phase 1).

## Collaboration

| Person | Tool | Role |
| --- | --- | --- |
| Wan | Meta Muse | Ideas, content drafts, product docs **on a branch + PR** |
| Owner | GitHub + Desktop AI | Review/merge PRs, API/AWS, release |

**Branching rule:** do **not** commit or push directly to `main`. See **`CONTRIBUTING.md`**.

Start here for agents: **`handoff.md`** → **`AGENTS.md`** → `CONTRIBUTING.md` → `docs/product/`.

**Wan first step (繁體):** clone from GitHub → `docs/runbooks/checkout-from-github-for-wan.md`  
Then preview: `docs/runbooks/preview-for-wan.md`

## Monorepo layout

```text
apps/web          Next.js website (Amplify)
apps/api          Express + TypeScript API (ECS)
apps/mobile       Reserved for Expo / React Native (Apple + Android)
packages/shared   Zod schemas, geo helpers
packages/db       MySQL migrations
packages/config   Shared TS/ESLint config
content/routes    Phase 1 curated routes (Markdown + GPX/GeoJSON)
infra/            AWS CDK + setup scripts
docs/product      Muse + Wan product specs
docs/design       Architecture
docs/runbooks     Preview, Muse workflow, deploy
.github/workflows CI/CD
```

## Quick start (Owner)

```bash
# Node 20+
npm install
npm run dev
```

Full local API + DB (when implemented):

```bash
npm run db:up
npm run db:migrate
npm run seed
npm run dev
```

## AWS

- IaC: `infra/` (CDK TypeScript)
- Web: Amplify (`amplify.yml`, app root `apps/web`)
- API: ECS Express Mode + private RDS MySQL
- Default region: `ap-southeast-1` (Singapore)
- Details: `docs/runbooks/deploy.md`

## Product docs

Index of planning files: **`docs/README.md`**.

- Wan’s 12 requirements: `docs/product/wan-content-requirements.md`
- Muse feature spec: `docs/product/FEATURE-SPEC.md`
- Muse share-site inventory (2026-12-20): `docs/product/muse-prototype-inventory.md`
- Public UI layout (Wanderlog-style): `docs/product/layout-wanderlog-reference.md`
- Member PII + passwordless/social auth: `docs/product/auth-pii.md`
- Architecture + PR plan: `docs/design/cycling-travel-system-architecture.md`

## License / privacy

Do not commit secrets. User-shared GPS must support home endpoint privacy cropping (Phase 2+).
