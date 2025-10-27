# Implementation Roadmap

## Overview

Phased approach for building SysOps Command Dashboard with incremental complexity.

## Phase 1: Foundation (Week 1-2)

### Objectives
- Establish development environment
- Create static L0 mockup
- Set up basic backend infrastructure

### Tasks

#### Backend Foundation
- [ ] Create `src/backend/server.js` with Express
- [ ] Implement health check endpoint (`GET /health`)
- [ ] Configure environment variable loading
- [ ] Set up Winston logging
- [ ] Add CORS middleware
- [ ] Create basic error handler

#### Frontend L0 Mockup
- [ ] Design L0 layout (3-card executive view)
- [ ] Create static HTML in `src/frontend/l0-static.html`
- [ ] Add placeholder data for cluster health, deployments, incidents
- [ ] Style with minimal CSS (status indicators: red/yellow/green)
- [ ] Test responsive layout

#### Infrastructure
- [ ] Configure Redis connection (local or Docker)
- [ ] Implement cache utility module
- [ ] Write connection retry logic
- [ ] Add cache health check

### Deliverables
- Working development server on port 3000
- Static L0 dashboard accessible at `/`
- Health endpoint returning server status
- Redis connected and cached

### Success Criteria
- `npm run dev` starts server without errors
- L0 mockup displays correctly in browser
- Health check returns 200 OK
- Redis connection established

---

## Phase 2: First Integration (Week 3-4)

### Objectives
- Integrate one external API (NewRelic recommended)
- Replace L0 static data with real data
- Establish integration pattern

### Tasks

#### NewRelic Integration
- [ ] Create `src/backend/services/newrelic.service.js`
- [ ] Implement `getApplications()` method
- [ ] Add schema validation using `/schemas/newrelic-applications.json`
- [ ] Configure API key from environment
- [ ] Implement exponential backoff for errors
- [ ] Cache responses (60s TTL)

#### API Routes
- [ ] Create `src/backend/routes/cluster.routes.js`
- [ ] Implement `GET /api/cluster/health` endpoint
- [ ] Aggregate NewRelic data into cluster status
- [ ] Return standardized response format
- [ ] Add error handling middleware

#### Dynamic L0
- [ ] Create `src/frontend/services/apiClient.service.js`
- [ ] Fetch cluster health from backend every 60s
- [ ] Update L0 UI with real data
- [ ] Show loading state during fetch
- [ ] Display error message on failure

### Deliverables
- Working NewRelic API integration
- L0 dashboard displaying real cluster health
- API endpoint documented

### Success Criteria
- NewRelic API returns valid data
- Schema validation passes
- L0 updates every 60 seconds
- Error handling works (disconnect NewRelic to test)

---

## Phase 3: Multi-Source Aggregation (Week 5-6)

### Objectives
- Add AWS and GitHub integrations
- Complete L0 with all data sources
- Implement caching strategy

### Tasks

#### AWS Integration
- [ ] Create `src/backend/services/aws.service.js`
- [ ] Use AWS CLI wrapper for EKS queries
- [ ] Implement `getClusterStatus()` method
- [ ] Add schema validation
- [ ] Cache EKS status (60s TTL)

#### GitHub Integration
- [ ] Create `src/backend/services/github.service.js`
- [ ] Fetch recent deployments via REST API
- [ ] Implement `getDeploymentCount()` method
- [ ] Add schema validation
- [ ] Cache deployment data (60s TTL)

#### L0 Completion
- [ ] Aggregate: NewRelic health + EKS status + GitHub deployments
- [ ] Calculate overall cluster health score
- [ ] Add deployment count to L0 cards
- [ ] Implement incident count (mock for now, Slack in Phase 4)

### Deliverables
- Three data sources feeding L0
- Consolidated cluster health metric
- Deployment tracking

### Success Criteria
- All three data sources update independently
- Cache reduces API calls by 80%+
- L0 shows accurate aggregate status

---

## Phase 4: L1 System Metrics (Week 7-8)

### Objectives
- Build interactive L1 view
- Add drill-down navigation
- Implement service topology

### Tasks

#### Backend Expansion
- [ ] Create `GET /api/metrics/kubernetes` endpoint
- [ ] Create `GET /api/metrics/topology` endpoint
- [ ] Query CloudWatch for CPU/memory metrics
- [ ] Aggregate pod health from EKS
- [ ] Cache L1 data (30s TTL)

#### React Setup
- [ ] Initialize React app in `src/frontend/`
- [ ] Configure Webpack or Vite
- [ ] Create base `App.js` with routing
- [ ] Set up component structure

#### L1 Components
- [ ] Create `L1Dashboard.jsx` page
- [ ] Build `MetricsChart.jsx` component (use chart library)
- [ ] Build `TopologyGraph.jsx` component (use vis.js or d3)
- [ ] Implement time range selector
- [ ] Add "View in NewRelic" link buttons

#### Navigation
- [ ] Add navigation bar to switch between L0/L1
- [ ] Clicking L0 cluster health card drills down to L1
- [ ] Breadcrumb trail for navigation

### Deliverables
- React frontend with routing
- L1 system metrics view
- Interactive charts and topology
- Drill-down from L0 to L1

### Success Criteria
- L1 updates every 30 seconds
- Charts render correctly
- Navigation works in both directions
- Links to native dashboards function

---

## Phase 5: L2 Component Details (Week 9-10)

### Objectives
- Implement real-time pod log viewer
- Add deployment pipeline visualization
- Enable component-specific actions

### Tasks

#### Real-Time Logs
- [ ] Create WebSocket endpoint for log streaming
- [ ] Implement `src/backend/services/logs.service.js`
- [ ] Use AWS CloudWatch Logs or Kubernetes API
- [ ] Create `LogViewer.jsx` component with auto-scroll
- [ ] Add log filtering (error, warn, info)

#### Pipeline Visualization
- [ ] Fetch GitHub Actions workflow runs
- [ ] Create `PipelineView.jsx` component
- [ ] Display stages with success/failure status
- [ ] Add re-run button (requires GitHub write permission)

#### Component Actions
- [ ] Implement `POST /api/pods/{id}/restart` endpoint
- [ ] Add authentication check (OAuth)
- [ ] Create confirmation modal for destructive actions
- [ ] Log all actions to audit trail

### Deliverables
- Real-time log viewer
- Pipeline status visualization
- Component restart capability

### Success Criteria
- Logs stream without delay
- Pipeline stages update on status change
- Actions require authentication
- Audit log captures all operations

---

## Phase 6: L3 Venue-Specific (Week 11-12)

### Objectives
- Implement configurable venue dashboards
- Add custom KPI support
- Enable per-environment filtering

### Tasks

#### Venue Configuration
- [ ] Create `venues.config.js` for venue definitions
- [ ] Add venue selector dropdown in UI
- [ ] Filter all metrics by selected venue
- [ ] Store venue preference in session

#### Custom KPIs
- [ ] Create generic KPI widget component
- [ ] Define KPI schemas in configuration
- [ ] Query custom metrics from CloudWatch
- [ ] Display in grid layout

#### Reporting
- [ ] Implement PDF export for L3 view
- [ ] Add CSV download for metric tables
- [ ] Create shareable dashboard link (JWT-protected)

### Deliverables
- Venue-specific dashboard views
- Custom KPI widgets
- Export capabilities

### Success Criteria
- Venue switching filters all data correctly
- Custom KPIs display accurate data
- PDF export renders correctly

---

## Phase 7: Authentication & Security (Week 13)

### Objectives
- Implement GitHub OAuth
- Add role-based access control
- Secure all endpoints

### Tasks

#### OAuth Flow
- [ ] Configure GitHub OAuth app
- [ ] Implement `GET /auth/github` redirect
- [ ] Implement `GET /auth/github/callback` handler
- [ ] Issue JWT on successful auth
- [ ] Store user session in Redis

#### Authorization
- [ ] Add JWT validation middleware
- [ ] Define roles: viewer, operator, admin
- [ ] Protect mutation endpoints (restart, etc.)
- [ ] Add role check to UI (hide unavailable actions)

#### Security Hardening
- [ ] Add Helmet.js security headers
- [ ] Implement rate limiting
- [ ] Add CSRF protection
- [ ] Configure HTTPS redirect

### Deliverables
- Working OAuth login flow
- Role-based access control
- Secured API endpoints

### Success Criteria
- Unauthenticated users redirected to login
- Operators can restart pods, viewers cannot
- No security warnings in production audit

---

## Phase 8: Deployment & Production (Week 14-15)

### Objectives
- Deploy to AWS infrastructure
- Set up CI/CD pipeline
- Configure monitoring

### Tasks

#### Infrastructure as Code
- [ ] Write Terraform for ECS cluster
- [ ] Define ECS task definition
- [ ] Set up ElastiCache for Redis
- [ ] Configure CloudFront for frontend
- [ ] Create IAM roles

#### CI/CD Pipeline
- [ ] Create `.github/workflows/deploy.yml`
- [ ] Add Docker build step
- [ ] Push image to ECR
- [ ] Deploy to ECS on merge to main
- [ ] Add automatic rollback on failure

#### Monitoring
- [ ] Send backend metrics to NewRelic
- [ ] Set up CloudWatch alarms
- [ ] Configure PagerDuty integration
- [ ] Create runbook in `/docs/runbooks/`

### Deliverables
- Production-ready infrastructure
- Automated deployment pipeline
- Self-monitoring dashboard

### Success Criteria
- Zero-downtime deployments
- Alarms trigger correctly
- Rollback works automatically

---

## Future Enhancements (Post-MVP)

### Advanced Features
- [ ] Slack bot commands ("restart pod X")
- [ ] Predictive alerts using ML
- [ ] Mobile app (React Native)
- [ ] Multi-region support
- [ ] GraphQL federation for complex queries

### Performance
- [ ] Implement server-sent events for real-time updates
- [ ] Add Redis pub/sub for distributed invalidation
- [ ] Optimize bundle size with code splitting
- [ ] Add service worker for offline support

### Operations
- [ ] Create dashboard deployment template for new venues
- [ ] Add cost tracking per venue
- [ ] Implement chaos engineering tests
- [ ] Build self-service onboarding portal

---

## Risk Mitigation

### Technical Risks
- **API Rate Limits**: Cache aggressively, implement backoff
- **Real-Time Log Volume**: Limit to last 1000 lines, add pagination
- **OAuth Configuration**: Document setup in detail, provide screenshots
- **AWS Permissions**: Use least-privilege IAM policies

### Operational Risks
- **Credential Rotation**: Automate with AWS Secrets Manager
- **Dashboard Downtime**: Deploy to multiple AZs, add healthchecks
- **False Alerts**: Tune thresholds incrementally
- **User Training**: Create video walkthroughs

### Schedule Risks
- **Integration Complexity**: Start simple, iterate
- **Dependency Delays**: Use mocks to unblock frontend
- **Scope Creep**: Defer L3 features to post-MVP if needed

---

## Success Metrics

### Technical
- API response time p95 < 500ms
- Cache hit rate > 80%
- Zero credential leaks
- 90% uptime SLA

### User
- Time to incident diagnosis < 2 minutes
- Deployment visibility within 30 seconds
- Fewer Slack interruptions for status checks
- Executive dashboard used daily

### Business
- Reduced mean time to resolution (MTTR)
- Improved deployment confidence
- Better capacity planning
- Faster onboarding for new SREs
