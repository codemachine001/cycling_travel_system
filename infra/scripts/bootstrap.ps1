# Owner: one-time AWS CDK bootstrap (PowerShell)
# Requires: AWS CLI, Node 20+, npm i -g aws-cdk

$ErrorActionPreference = "Stop"
$Region = if ($env:AWS_REGION) { $env:AWS_REGION } else { "ap-southeast-1" }

Write-Host "Region: $Region"
aws sts get-caller-identity
$Account = (aws sts get-caller-identity --query Account --output text)
Write-Host "Bootstrapping aws://$Account/$Region"
npx cdk bootstrap "aws://$Account/$Region"
Write-Host "Done. Next: implement stacks then npm run deploy:dev -w @cts/infra"
