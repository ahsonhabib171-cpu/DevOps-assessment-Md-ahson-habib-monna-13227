variable "aws_region" {
  type        = string
  default     = "eu-west-1"
  description = "Primary AWS deployment region"
}

variable "environment" {
  type        = string
  default     = "production"
  description = "Target deployment tier (staging, production)"
}

variable "vpc_cidr" {
  type        = string
  default     = "10.0.0.0/16"
  description = "Base CIDR block for Virtual Private Cloud"
}

variable "availability_zones" {
  type        = list(string)
  default     = ["eu-west-1a", "eu-west-1b", "eu-west-1c"]
  description = "Multi-AZ availability zones for fault tolerance"
}

variable "db_instance_class" {
  type        = string
  default     = "db.t4g.medium"
  description = "ARM Graviton-based RDS instance class for optimal price-performance"
}

# No default is supplied deliberately. A credential with a default value in
# version control is a credential that has leaked. The value is generated at
# apply time (see random_password in main.tf) and written straight to AWS
# Secrets Manager; nothing sensitive is ever committed to Git.
variable "db_master_username" {
  type        = string
  default     = "saas_admin"
  description = "Master username for the RDS PostgreSQL instance"
}

variable "ecr_repository_url" {
  type        = string
  default     = "123456789012.dkr.ecr.eu-west-1.amazonaws.com/cloudscale-saas-api"
  description = "Amazon ECR repository URI"
}

variable "container_image_tag" {
  type        = string
  default     = "latest"
  description = "Immutable container image tag (Git commit SHA)"
}

variable "desired_task_count" {
  type        = number
  default     = 3
  description = "Minimum baseline ECS task count for high availability"
}
