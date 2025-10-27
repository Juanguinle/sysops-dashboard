# ADR 001: Technology Stack Selection

**Status**: Accepted

**Date**: 2025-10-27

**Decision Makers**: SysOps Team, Platform Engineering

---

## Context

Building a hierarchical operations dashboard requires aggregating data from multiple sources (NewRelic, AWS, GitHub, Slack) and presenting it through progressive drill-down interfaces. The system must handle real-time updates, maintain performance under load, and support future extensibility.

## Decision

### Frontend: React + Vanilla JS Hybrid

**Primary**: React for L1-L3 interactive views

**Fallback**: Vanilla JS for L0 executive summary (static HTML viable)

**Rationale**:
- React component model aligns with hierarchical drill-down
- Virtual DOM optimizes frequent metric updates
- Large ecosystem for charts and topology graphs
- Vanilla JS keeps L0 lightweight for embedding in external dashboards
- No framework lock-in for simple views

**Alternatives Considered**:
- Vue.js: Smaller ecosystem for enterprise tooling
- Angular: Over-engineered for dashboard use case
- Svelte: Insufficient third-party integrations

### Backend: Node.js

**Framework**: Express.js for API server

**Runtime**: Node.js 18 LTS

**Rationale**:
- JavaScript unification with frontend (shared types/schemas)
- Non-blocking I/O matches high-frequency polling pattern
- Native async/await for concurrent API aggregation
- Extensive libraries for AWS SDK, REST clients
- Easy Docker containerization

**Alternatives Considered**:
- Python (Flask/FastAPI): Considered for team Python familiarity, rejected due to async complexity and slower JSON serialization
- Go: Superior performance but steeper learning curve for team
- Java (Spring): Overkill for API aggregation layer

### Data Aggregation Pattern: Polling + Caching

**Pattern**: Backend polls external APIs, caches results, frontend polls backend

**Cache**: Redis for distributed cache across ECS tasks

**Rationale**:
- Simpler than webhook management for multiple sources
- Cache shields external APIs from rate limits
- Redis TTL matches drill-down level refresh requirements
- Polling intervals: L0=60s, L1=30s, L2=10s, L3=300s

**Alternatives Considered**:
- Webhooks only: Not supported by all sources, complex failure handling
- Server-Sent Events: Incompatible with CloudFront caching
- GraphQL subscriptions: Over-engineered for dashboard

### Authentication: OAuth + API Keys

**User Auth**: GitHub OAuth 2.0

**Service Auth**: AWS IAM roles + API keys

**Rationale**:
- GitHub OAuth leverages existing enterprise SSO
- IAM roles avoid credential rotation burden
- API keys acceptable for NewRelic/Slack (no user context needed)
- JWT for session management (stateless backend)

**Alternatives Considered**:
- SAML: Overhead for dashboard-only app
- Multi-provider OAuth: Unnecessary complexity
- Basic auth: Insufficient for audit requirements

### Deployment: GitOps with ECS

**Infrastructure**: Terraform for AWS resources

**Container Orchestration**: ECS Fargate (not EKS for dashboard itself)

**CI/CD**: GitHub Actions

**Rationale**:
- GitOps ensures infrastructure reproducibility
- ECS simpler than EKS for single-app deployment
- Fargate eliminates node management
- GitHub Actions native integration with repo

**Alternatives Considered**:
- EKS: Overhead for non-microservice architecture
- Lambda: Cold start latency unacceptable for real-time dashboard
- VM-based: Manual scaling and patching burden

### Schema Management: JSON Schema

**Location**: `/schemas` directory in repo

**Format**: JSON Schema Draft 7

**Rationale**:
- Documents API contracts before integration
- Enables automated TypeScript type generation
- Validates incoming API responses for breaking changes
- Version control via git

**Alternatives Considered**:
- Protocol Buffers: Overkill for REST API consumption
- OpenAPI: Better for exposing APIs than consuming them
- Inline validation: No documentation artifact

---

## Consequences

### Positive
- Unified JavaScript reduces context switching
- Redis cache improves response times 10x vs direct API calls
- GitOps workflow enables disaster recovery
- OAuth simplifies user management
- Schema-first approach prevents integration failures

### Negative
- Node.js single-threaded limits CPU-bound operations (mitigated by ECS horizontal scaling)
- Polling introduces latency vs webhooks (acceptable for dashboard use case)
- Redis adds operational dependency (mitigated by ElastiCache managed service)
- React bundle size larger than vanilla JS (mitigated by code splitting)

### Neutral
- Team must learn React hooks if unfamiliar
- Terraform state requires S3 backend setup
- OAuth callback requires public endpoint

---

## Implementation Notes

### Phase 1: Foundation (Week 1-2)
- Set up Express.js API server with health endpoint
- Configure Redis connection with retry logic
- Implement GitHub OAuth flow
- Create L0 static HTML with mock data

### Phase 2: Integration (Week 3-4)
- Integrate NewRelic API with schema validation
- Implement AWS CLI wrapper for EKS queries
- Add GitHub Actions API client
- Build Redis caching layer

### Phase 3: Frontend (Week 5-6)
- Develop React components for L1-L3
- Implement drill-down navigation
- Add error boundaries and loading states
- Create link generators for native dashboards

### Phase 4: Deployment (Week 7-8)
- Write Terraform for ECS, Redis, CloudFront
- Configure GitHub Actions CI/CD pipeline
- Set up monitoring for dashboard itself
- Document runbook for operations team

---

## Review Schedule

**Next Review**: After Phase 2 completion

**Triggers for Re-evaluation**:
- External API rate limit issues
- Response time SLA violations (>500ms p95)
- Team velocity concerns with React
- Cost overruns from Redis or ECS

---

## References

- [NewRelic API Documentation](https://docs.newrelic.com/docs/apis/)
- [AWS EKS Best Practices](https://aws.github.io/aws-eks-best-practices/)
- [GitHub REST API](https://docs.github.com/en/rest)
- [OAuth 2.0 Specification](https://oauth.net/2/)
- [Redis Caching Patterns](https://redis.io/docs/manual/patterns/)
