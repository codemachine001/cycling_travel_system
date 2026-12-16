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

## Database (from PR-003 onward)

```bash
npm run db:up
npm run db:migrate
npm run seed
```

## Useful docs

- Wan preview: `preview-for-wan.md`
- Muse content: `muse-content-workflow.md`
- AWS: `deploy.md`
