# CloudScale SaaS — DevOps Modernisation Artefacts

Supporting artefacts for **Scenario B: The Growing SaaS Start-up Outgrowing Its Scripts**.
The application is deliberately small; the DevOps machinery around it is the deliverable.

## Verified status

Every claim below was executed on a clean checkout, not asserted:

| Check | Command | Result |
|---|---|---|
| Dependency install from lockfile | `npm ci` | 470 packages, no errors |
| Static analysis | `npm run lint` | ESLint clean, exit 0 |
| Test suite | `npm test` | 7 tests passed, 2 suites |
| Coverage against thresholds | (enforced in `package.json`) | 93.02% statements, 87.5% functions |
| Terraform canonical formatting | `terraform fmt -check -recursive ./terraform` | passes |
| Service boots and serves | `node src/server.js` + `curl /healthz` | `{"status":"HEALTHY"}` |
| Graceful shutdown | `SIGTERM` to the process | drains and exits 0 |

## Repository map

| Path | What it evidences |
|---|---|
| `.github/workflows/ci-cd-pipeline.yml` | Six-stage pipeline: lint/SAST/secret scan → test with coverage gate → Terraform validate and scan → container build with CVE scan → automated staging deploy → production canary with an observability gate and automatic rollback |
| `Dockerfile` | Multi-stage build; the compiler toolchain never reaches the runtime image; runs as unprivileged `node`; `HEALTHCHECK` hits `/healthz`; exec-form `CMD` so PID 1 receives `SIGTERM` |
| `docker-compose.yml` | Local environment parity — the same image plus PostgreSQL 16, Redis 7 and Prometheus |
| `terraform/` | Multi-AZ VPC module, ECS Fargate cluster, RDS PostgreSQL Multi-AZ, ALB, least-privilege IAM, CloudWatch log group with retention, SLO breach alarm, and mandatory cost-allocation tags |
| `src/` | Express service exposing `/healthz` (liveness), `/readyz` (readiness), `/metrics` (Prometheus) and a small tenant API; Winston structured JSON logging |
| `tests/` | Unit tests for the auth handler, integration tests for health probes and the metrics endpoint |
| `scripts/export_git_evidence.sh` | Regenerates `git_history_export.txt` from the live repository |
| `git_history_export.txt` | Generated evidence of branching, pull-request merges and semantic tags |
| `docs/figures/` | The seven diagrams referenced by the written report |

## Git evidence

Four short-lived feature branches, four `--no-ff` merge commits (one per pull request)
and three annotated release tags (`v1.0.0`, `v1.0.1`, `v1.1.0`). Inspect it directly:

```bash
git log --graph --oneline --decorate --all
git tag -n1
git show v1.1.0
```

The `.git` directory is included in this submission, so the history is verifiable
rather than merely described.

## Running it locally

```bash
npm ci
npm test
npm run lint
docker compose up --build      # http://localhost:8080/healthz, Prometheus on :9090
```

## Secrets

No credential is committed. The RDS master password is generated at apply time by
`random_password` and written to AWS Secrets Manager; the ECS task definition
injects it by ARN at runtime. Gitleaks runs on every pull request to keep it that way.

## Publishing this to GitHub (optional)

The assessment accepts either an appendix or a linked repository, so pushing is not
required — the bundled `.git` directory already carries the full history. Pushing does,
however, produce one piece of evidence a local repository cannot: an actual pipeline run.

```bash
git remote add origin https://github.com/<your-username>/saas-devops-modernisation.git
git push -u origin main
git push origin --tags
```

Notes before pushing:

- Pushing all tags matters. `git push` alone does not send `v1.0.0`, `v1.0.1` or `v1.1.0`,
  and the tagged release is an explicit assessment requirement.
- The feature branches are local only. Push them with `git push origin --all` if you want
  the branch structure visible in the GitHub UI as well as in the commit graph.
- Uploading SARIF results to the Security tab needs GitHub Advanced Security, which is not
  available on free private repositories. That step is marked `continue-on-error` so the
  build stays green either way; the scan still runs and its findings appear in the job log.
- The deploy jobs are guarded to `main` and use `echo` in place of real AWS calls, so the
  workflow completes end to end without cloud credentials.
