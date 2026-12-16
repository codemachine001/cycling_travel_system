# infra — AWS CDK (TypeScript)

Owner-only for deploy. Default region: **`ap-southeast-1`**.

## Planned stacks (PR-010)

- VPC: public + private subnets
- RDS MySQL **private** (no public access)
- ECS **Express Mode** API in **public subnets** (internet-facing ALB, no NAT in v1)
- Secrets Manager, ECR, CloudWatch log groups
- GitHub OIDC deploy role

## Scripts

| Script | Purpose |
| --- | --- |
| `scripts/bootstrap.sh` / `.ps1` | One-time CDK bootstrap notes |
| `npm run synth` | `cdk synth` (wired in PR-010) |
| `npm run deploy:dev` | Deploy dev environment |

See `docs/runbooks/deploy.md`.

## Forbidden for Wan / Meta Muse

Do not edit or deploy this folder unless Owner explicitly asks.
