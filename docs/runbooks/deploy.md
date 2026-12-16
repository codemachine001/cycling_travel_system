# Deploy runbook (Owner)

AWS region default: **`ap-southeast-1` (Singapore)**. Change later via CDK context if needed.

## Layout

| Path | Role |
| --- | --- |
| `infra/` | AWS CDK (TypeScript): VPC, private RDS, ECS Express Mode API, secrets, ECR, OIDC |
| `infra/scripts/` | Helper scripts (bootstrap, synth, deploy) |
| `amplify.yml` | Amplify Hosting for `apps/web` |
| `.github/workflows/` | CI + deploy via GitHub OIDC |

## First-time bootstrap (once)

1. Install: Node 20+, AWS CLI v2, `npm i -g aws-cdk`
2. `aws configure` (or SSO) for the target account; region `ap-southeast-1`
3. From repo root:
   ```bash
   cd infra
   npm install
   npx cdk bootstrap aws://<ACCOUNT_ID>/ap-southeast-1
   npm run deploy:dev
   ```
4. Connect Amplify app to this GitHub repo; app root `apps/web` (see `amplify.yml`)
5. Put secrets in **Secrets Manager** / Amplify env / GitHub Actions secrets — never commit them

## Ongoing

- Push to `main` (or release branch) → GitHub Actions test → deploy API image to ECR/ECS → Amplify builds web
- Prod: `ENABLE_ADMIN_RESEED=false`; seed curated content via CI/deploy job only

## Rollback

- ECS: redeploy previous task definition revision
- Amplify: redeploy previous successful build
- DB: expand-contract migrations; avoid destructive down-migrations in prod

## Wan / Muse

Do **not** run CDK deploy or change `infra/` unless Owner explicitly asks.
