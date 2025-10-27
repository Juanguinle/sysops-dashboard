# SysOps Command Dashboard

Hierarchical operations dashboard aggregating multi-source telemetry data with progressive drill-down capability.

## Architecture Overview

Four-level drill-down hierarchy:

- **L0**: Executive summary - cluster health, deployment status, incident count
- **L1**: System metrics - Kubernetes health, service topology
- **L2**: Component details - pod logs, pipeline stages
- **L3**: Venue-specific - system inventory, custom KPIs per deployment environment

## Data Sources

- **NewRelic**: Application performance metrics, distributed tracing
- **AWS**: Infrastructure status, CloudWatch metrics, ECS/EKS health
- **GitHub**: Deployment pipeline status, release tracking
- **Slack**: Incident notifications, alert aggregation

## Technology Stack

- **Frontend**: React with vanilla JS fallback for static views
- **Backend**: Node.js API aggregation layer
- **Auth**: OAuth (GitHub), AWS IAM, API keys (NewRelic/Slack)
- **Deployment**: GitOps workflow, infrastructure as code

See `/docs/decisions/001-tech-stack.md` for rationale.

## Repository Structure

```
/src              - Application source code
  /frontend       - Dashboard UI components
  /backend        - API aggregation services
/docs             - Architecture and decision documentation
  /decisions      - Architectural Decision Records (ADR)
/schemas          - API response schemas and data contracts
/scripts          - Automation and deployment scripts
```

## Development Workflow

1. Document architectural decisions in `/docs/decisions/*.md`
2. Define data schemas in `/schemas` before integration
3. Start with static HTML + mock data
4. Implement API integrations incrementally
5. Link to native dashboards, avoid chart replication

## Setup Instructions

### Prerequisites

- Node.js 18+ or Python 3.9+
- AWS CLI configured with appropriate credentials
- API keys for NewRelic, GitHub, Slack

### Local Development

```bash
# Install dependencies
npm install

# Set environment variables
cp .env.example .env
# Edit .env with your API keys and endpoints

# Run development server
npm run dev
```

### Environment Variables

```
NEWRELIC_API_KEY=
NEWRELIC_ACCOUNT_ID=
AWS_REGION=
GITHUB_TOKEN=
SLACK_BOT_TOKEN=
```

**Never commit credentials to the repository.**

## Integration Approach

- Use `bash_tool` for AWS CLI operations
- Use `curl` for NewRelic/GitHub REST APIs
- Store response schemas in `/schemas` directory
- Link to native dashboards for detailed charts
- No credential storage in code

## Security

- All credentials via environment variables
- OAuth for user authentication
- IAM roles for AWS resource access
- API key rotation policy documented in `/docs/security.md`

## Contributing

1. Create feature branch from `main`
2. Document decision in `/docs/decisions` if architectural
3. Submit PR with tests and documentation updates
4. Require approval from SysOps team lead
