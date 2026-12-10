output "site_url" {
  value = "https://${var.domain}"
}

output "s3_bucket" {
  description = "GitHub repository variable S3_BUCKET."
  value       = aws_s3_bucket.site.id
}

output "cloudfront_distribution_id" {
  description = "GitHub repository variable CLOUDFRONT_DISTRIBUTION_ID."
  value       = aws_cloudfront_distribution.site.id
}

output "github_deploy_role_arn" {
  description = "GitHub repository variable AWS_ROLE_ARN."
  value       = aws_iam_role.github_deploy.arn
}

output "cloudfront_domain" {
  value = aws_cloudfront_distribution.site.domain_name
}
