# Local development (Owner)

## Prerequisites

- Node.js 20+ (`nvm use` / `.nvmrc`)
- Docker Desktop (for MySQL)
- Git

## Install & run scaffold

```bash
cp .env.example .env
npm install
npm run dev
```

- Web: http://localhost:3000  
- API: http://localhost:4000/api/v1/healthz  

## Database (PR-003)

```bash
cp .env.example .env   # DATABASE_URL already matches docker-compose
npm run db:up          # docker compose MySQL 8.4
npm run db:migrate     # mysql2 runner → packages/db/migrations
# npm run seed         # PR-006
```

Details: `packages/db/README.md`.

## Useful docs

- Wan preview: `preview-for-wan.md`
- Muse content: `muse-content-workflow.md`
- AWS: `deploy.md`
