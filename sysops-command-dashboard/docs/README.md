# Documentation Index

## Architecture

- [ARCHITECTURE.md](../ARCHITECTURE.md) - System architecture, data flow, integration points
- [decisions/001-tech-stack.md](decisions/001-tech-stack.md) - Technology selection rationale

## Guides

### Setup
- [README.md](../README.md) - Project overview and quick start
- `.env.example` - Environment variable template

### Integration
- [schemas/README.md](../schemas/README.md) - API response schemas
- [scripts/README.md](../scripts/README.md) - Automation utilities

## Architecture Decision Records (ADR)

ADRs document significant architectural choices. Each ADR follows this structure:

```
# ADR-NNN: Title

Date: YYYY-MM-DD
Status: [Proposed | Accepted | Deprecated | Superseded]
Deciders: [Team members]

## Context
## Decision
## Consequences
## References
## Review Date
```

### Active ADRs

- [ADR-001: Technology Stack Selection](decisions/001-tech-stack.md)

## API Documentation

### External APIs

- [NewRelic REST API v2](https://docs.newrelic.com/docs/apis/rest-api-v2/)
- [AWS SDK JavaScript v3](https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/)
- [GitHub REST API](https://docs.github.com/en/rest)
- [Slack Web API](https://api.slack.com/web)

### Internal Endpoints

Backend API endpoints documented in `/src/backend/routes/README.md` (to be created during implementation).

## Security

### Credential Management

All credentials stored in environment variables. See `.env.example` for required values.

**Never commit**:
- `.env` files
- API keys or tokens
- AWS credentials
- Private keys

### Authentication Flow

1. User authenticates via GitHub OAuth
2. Backend validates token
3. JWT issued for session
4. Backend uses service credentials for external APIs

## Development Workflow

1. Create feature branch from `main`
2. Document architectural decisions in `/docs/decisions` if applicable
3. Implement with tests
4. Update relevant documentation
5. Create pull request
6. CI pipeline validates (lint, test, build)
7. Code review and approval
8. Merge to `main`
9. Automated deployment to staging
10. Manual promotion to production

## Testing Strategy

- **Unit tests**: Jest for business logic
- **Integration tests**: API client wrappers with mocked responses
- **E2E tests**: Playwright for dashboard user flows
- **Schema validation**: All external API responses validated against schemas

## Monitoring

- Application logs: Structured JSON to CloudWatch
- Performance metrics: NewRelic APM
- Error tracking: Slack notifications
- Health checks: `/health` endpoint

## Troubleshooting

Common issues and resolutions to be documented in `/docs/troubleshooting.md` as they arise.
