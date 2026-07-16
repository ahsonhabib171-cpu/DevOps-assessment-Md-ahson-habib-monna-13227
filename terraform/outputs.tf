output "alb_dns_name" {
  description = "Public Application Load Balancer endpoint"
  value       = aws_lb.external.dns_name
}

output "ecs_cluster_name" {
  description = "Name of ECS Cluster"
  value       = aws_ecs_cluster.main.name
}

output "rds_endpoint" {
  description = "Primary RDS PostgreSQL connection endpoint"
  value       = aws_db_instance.postgres.endpoint
}
