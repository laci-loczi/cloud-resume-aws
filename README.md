# loczidity.me — serverless resume on AWS

My resume site, built as a small production system that costs $0 a month to run.

**Live:** https://loczidity.me

```
Browser ──HTTPS──▶ CloudFront ──/*──────▶ S3 (private, OAC)
                       │
                       └──/api/*──▶ Lambda Function URL (IAM auth, OAC) ──▶ DynamoDB

GitHub Actions ──OIDC──▶ IAM role ──▶ s3 sync + CloudFront invalidation
```

## What makes it interesting

- **No public endpoints except the CDN.** The S3 bucket is private, and the Lambda function URL uses `AWS_IAM` auth.
  CloudFront signs requests to both origins with Origin Access Control, so nobody can call the API around the CDN.
- **No stored credentials.** GitHub Actions gets a short-lived AWS session through OIDC. The IAM role trusts only
  the `main` branch of this repository and can only write to the site bucket and invalidate this distribution.
- **Everything is Terraform:** bucket, distribution, certificate, Cloudflare DNS records, Lambda, table, IAM.
- **Hardened responses:** strict Content-Security-Policy (no third-party scripts, fonts are self-hosted), HSTS,
  `X-Frame-Options: DENY`, `nosniff`, Referrer-Policy and Permissions-Policy, all set at the edge.
- **Cost ceiling by design:** DynamoDB uses 1 RCU / 1 WCU of provisioned capacity (always-free tier), logs expire after
  7 days, and everything else stays inside the CloudFront and Lambda free allowances.

## Repository layout

| Path | Contents |
|---|---|
| `site/` | Static site: HTML, CSS, JS, fonts, CV PDFs. English and Hungarian in one page. |
| `backend/visitor_counter/` | Python Lambda for the visitor counter, with unit tests. |
| `infra/` | Terraform for AWS and Cloudflare. |
| `.github/workflows/` | Tests, deploy, CodeQL. |

## Running it yourself

Prerequisites: Terraform ≥ 1.6, AWS CLI with admin credentials (`aws login` or `aws configure sso`), and a Cloudflare API
token with **Zone → DNS → Edit** permission on the zone.

```sh
cd infra
cp terraform.tfvars.example terraform.tfvars   # set cloudflare_zone_id
export CLOUDFLARE_API_TOKEN=...                 # PowerShell: $env:CLOUDFLARE_API_TOKEN="..."
terraform init
terraform apply
```

Then set three repository variables from the outputs (Settings → Secrets and variables → Actions → Variables):
`AWS_ROLE_ARN`, `S3_BUCKET`, `CLOUDFRONT_DISTRIBUTION_ID`. Every push to `main` then tests and deploys the site.

Backend code changes are deployed with `terraform apply`.

## Tests

```sh
pip install boto3 pytest
python -m pytest backend
```
