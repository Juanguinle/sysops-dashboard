# Architecture Documentation

## System Overview

SysOps Command Dashboard is a multi-tier aggregation platform providing hierarchical visibility into distributed system operations.

## Data Flow Architecture

```
External Sources          API Layer              Frontend
┌─────────────┐          ┌──────────┐          ┌─────────┐
│  NewRelic   │─────────▶│          │          │   L0    │
│     API     │          │  Node.js │          │Executive│
└─────────────┘          │  Aggre-  │◀────────▶│ Summary │
                         │  gation  │          ├─────────┤
┌─────────────┐          │  Server  │          │   L1    │
│    AWS      │─────────▶│          │          │ System  │
│ CloudWatch  │          │  Cache:  │          │ Metrics │
└─────────────┘          │  Redis   │          ├─────────┤
                         │          │          │   L2    │
┌─────────────┐          │  Auth:   │          │Component│
│   GitHub    │─────────▶│  OAuth   │          │ Details │
│     API     │          │          │          ├─────────┤
└─────────────┘          └──────────┘          │   L3    │
                                               │  Venue  │
┌─────────────┐                                │Specific │
│    Slack    │─────────────────────────────▶ └─────────┘
│     API     │  (Webhook for incidents)
└─────────────┘
```

## Hierarchical Drill-Down Model

### L0: Executive Summary
**Purpose**: 30-second health snapshot for leadership

**Data Points**:
- Cluster health status (healthy/degraded/critical)
- Active deployment count
- Incident count (last 24h)
- Service availability percentage

**Sources**: Aggregated from AWS EKS, GitHub Actions, NewRelic alerts

**Update Frequency**: 60 seconds

**UI Pattern**: Status cards with red/yellow/green indicators

---

### L1: System Metrics
**Purpose**: Engineering team operational view

**Data Points**:
- Kubernetes node/pod health
- Service dependency topology
- CPU/Memory utilization trends
- Network throughput

**Sources**: AWS CloudWatch, Kubernetes API, NewRelic infrastructure

**Update Frequency**: 30 seconds

**UI Pattern**: Interactive topology graph, metric charts with time range selector

**Links**: Direct links to NewRelic dashboards, AWS console, Grafana

---

### L2: Component Details
**Purpose**: Deep dive into specific service issues

**Data Points**:
- Pod logs (last 1000 lines)
- Deployment pipeline stages
- Container restart counts
- Error rate by endpoint

**Sources**: Kubernetes logs, GitHub Actions, NewRelic APM

**Update Frequency**: 10 seconds (real-time for logs)

**UI Pattern**: Log viewer, pipeline visualization, error timeline

**Actions**: Restart pod, rollback deployment, trigger pipeline

---

### L3: Venue-Specific
**Purpose**: Custom KPIs per deployment environment

**Data Points**:
- Environment-specific system inventory
- Customer-facing metrics (e.g., transaction volume)
- Regional performance benchmarks
- Compliance status checks

**Sources**: All sources + custom venue configurations

**Update Frequency**: 5 minutes (varies by metric)

**UI Pattern**: Configurable widget dashboard, exportable reports

## Integration Architecture

### NewRelic Integration
**Method**: REST API via curl

**Endpoints Used**:
- `/v2/applications.json` - Application list and health
- `/v2/applications/{id}/metrics.json` - Time-series metrics
- `/v2/alerts_incidents.json` - Active incidents

**Authentication**: API key in header `X-Api-Key`

**Schema Storage**: `/schemas/newrelic-*.json`

**Rate Limits**: 1000 requests/min per account

**Error Handling**: Exponential backoff, cache stale data on failure

---

### AWS Integration
**Method**: AWS CLI + SDK (boto3 for Python path)

**Services Used**:
- **EKS**: Cluster status, node groups
- **CloudWatch**: Metrics, logs, alarms
- **ECS**: Task status (if applicable)

**Authentication**: IAM role via AWS CLI config

**Commands**:
```bash
aws eks describe-cluster --name <cluster-name>
aws cloudwatch get-metric-statistics --namespace AWS/EKS
aws logs tail <log-group-name> --follow
```

**Schema Storage**: `/schemas/aws-*.json`

**Error Handling**: Assume role refresh, regional failover

---

### GitHub Integration
**Method**: REST API + GraphQL for complex queries

**Endpoints Used**:
- `/repos/{owner}/{repo}/actions/runs` - Workflow runs
- `/repos/{owner}/{repo}/deployments` - Deployment status
- GraphQL: Deployment protection rules, environment status

**Authentication**: Personal access token or GitHub App

**Schema Storage**: `/schemas/github-*.json`

**Rate Limits**: 5000 requests/hour (authenticated)

**Webhooks**: Optional real-time updates via webhook endpoint

---

### Slack Integration
**Method**: Incoming webhooks + Events API

**Use Cases**:
- Receive incident notifications from Slack channels
- Post deployment status updates
- Alert aggregation from multiple channels

**Authentication**: Bot token with `channels:history`, `chat:write` scopes

**Schema Storage**: `/schemas/slack-*.json`

**Implementation**: Webhook receiver at `/api/webhooks/slack`

## Caching Strategy

### Redis Cache Layers
- **L0 Data**: 60s TTL, background refresh
- **L1 Metrics**: 30s TTL, lazy load
- **L2 Logs**: No cache (real-time)
- **L3 KPIs**: 300s TTL, configurable per venue

### Cache Keys
```
cluster:health:{cluster_id}
github:deployments:{repo}:{environment}
newrelic:incidents:{account_id}
aws:eks:{cluster_name}:status
```

## Authentication Flow

### User Authentication
1. User navigates to dashboard
2. OAuth redirect to GitHub
3. Callback receives token
4. JWT issued for session
5. JWT validated on API requests

### Service Authentication
- AWS: IAM role assumed by backend service
- NewRelic: API key from environment variable
- GitHub: Personal access token or GitHub App
- Slack: Bot token from environment variable

## Security Considerations

### Credential Management
- All secrets in environment variables
- No credentials in git repository
- Secret rotation every 90 days
- Audit log for API key usage

### Network Security
- Backend API behind VPC
- Public frontend via CloudFront
- API Gateway for rate limiting
- CORS restricted to dashboard domain

### Data Privacy
- No PII stored in cache
- Logs redacted for sensitive data
- API responses filtered for user role
- Audit trail for L3 venue access

## Deployment Pipeline

### GitOps Workflow
1. PR created with infrastructure changes
2. Terraform plan generated in CI
3. Approval required for production
4. Terraform apply on merge to main
5. Docker image built and pushed to ECR
6. ECS/EKS deployment updated via Helm

### Rollback Strategy
- Automated rollback on health check failure
- Manual rollback via GitHub Actions workflow
- Canary deployment for frontend changes
- Blue/green for backend API

## Monitoring Dashboard Itself

### Self-Monitoring
- Backend API metrics to NewRelic
- Frontend errors to Sentry
- Uptime checks via Pingdom
- Synthetic transactions for drill-down paths

### Alerting
- API response time > 500ms
- Error rate > 1%
- Cache hit rate < 80%
- External API failure > 3 consecutive attempts

## Scalability Plan

### Current Capacity
- Backend: 2 ECS tasks (1 vCPU, 2GB RAM each)
- Frontend: CloudFront CDN
- Redis: t3.small ElastiCache

### Scaling Triggers
- CPU > 70% for 5 minutes: Add ECS task
- Redis memory > 80%: Upgrade instance
- CloudFront 5xx rate > 0.1%: Investigate origin

### Future Considerations
- Horizontal scaling for multiple clusters
- Multi-region deployment for global teams
- GraphQL federation for complex queries
