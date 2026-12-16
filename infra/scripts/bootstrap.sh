#!/usr/bin/env bash
# Owner: one-time AWS CDK bootstrap
set -euo pipefail
REGION="${AWS_REGION:-ap-southeast-1}"
echo "Region: $REGION"
aws sts get-caller-identity
ACCOUNT="$(aws sts get-caller-identity --query Account --output text)"
echo "Bootstrapping aws://${ACCOUNT}/${REGION}"
npx cdk bootstrap "aws://${ACCOUNT}/${REGION}"
echo "Done. Next: implement stacks then npm run deploy:dev -w @cts/infra"
