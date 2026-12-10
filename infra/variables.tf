variable "project" {
  description = "Name prefix for all resources."
  type        = string
  default     = "loczidity-resume"
}

variable "aws_region" {
  description = "Region for S3, Lambda and DynamoDB."
  type        = string
  default     = "eu-central-1"
}

variable "domain" {
  description = "Apex domain served by the site. www redirects to it."
  type        = string
  default     = "loczidity.me"
}

variable "cloudflare_zone_id" {
  description = "Cloudflare zone ID of the domain (Cloudflare dashboard → domain → Overview, right column)."
  type        = string
}

variable "github_repository" {
  description = "owner/name of the GitHub repository allowed to deploy."
  type        = string
  default     = "laci-loczi/cloud-resume-aws"
}

variable "create_github_oidc_provider" {
  description = "Set to false if the account already has the token.actions.githubusercontent.com OIDC provider."
  type        = bool
  default     = true
}

variable "site_enabled" {
  description = "false takes the site offline: removes the apex/www DNS records and disables the CloudFront distribution, so no request reaches AWS. Everything else is kept."
  type        = bool
  default     = true
}

variable "initial_visitor_count" {
  description = "Starting value of the counter, written only when the table is first created."
  type        = number
  default     = 0
}
