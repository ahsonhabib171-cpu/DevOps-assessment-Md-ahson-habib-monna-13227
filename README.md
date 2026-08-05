# CloudScale SaaS DevOps Modernisation Platform

This repository provides the complete, working implementation and evidence artefacts for the enterprise DevOps transformation strategy (Scenario B: The Growing SaaS Start-up Outgrowing Its Scripts).

## Repository Contents & Architecture

- `.github/workflows/ci-cd-pipeline.yml`: Complete Multi-Stage CI/CD pipeline including SAST, Secret Scanning, SCA, Unit/Integration testing, Container CVE scanning, Staging deployment, and Gated Canary Production Rollout with automated rollback.
- `Dockerfile`: Production-hardened, multi-stage Dockerfile adhering to least privilege (non-root `node` UID 1000) and layer-cache optimization.
- `docker-compose.yml`: Local environment parity definition (API, PostgreSQL 16, Redis 7, and Prometheus).
- `terraform/`: Complete modular Infrastructure as Code configuration specifying secure Multi-AZ VPC, AWS ECS Fargate cluster, RDS PostgreSQL Multi-AZ, Application Load Balancers, IAM Least Privilege, and CloudWatch SLO Alarms.
- `src/`: Production microservice implementation supporting `/healthz` (liveness), `/readyz` (readiness), `/metrics` (Prometheus metrics), and tenant API endpoints.
- `tests/`: Automated unit and integration test suites validating functional requirements, health probes, and observability exports.
- `git_history_export.txt`: Evidence of Git collaborative workflow, semantic branching, pull request integration, and release tagging (`v1.0.0`, `v1.1.0`).
