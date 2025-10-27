# L0 Dashboard Mockup - Documentation

## Overview

Static HTML mockup of L0 Executive Summary dashboard showing system health at a glance.

## File Location

`src/frontend/l0-static.html`

## Design Specifications

### Layout
- **Grid**: 3-column responsive grid (1 column on mobile)
- **Card size**: Minimum 350px width, auto-fit
- **Spacing**: 24px gap between cards
- **Container**: Max-width 1400px, centered

### Color Scheme
- **Background**: Dark gradient (#1e293b to #0f172a)
- **Cards**: Semi-transparent with backdrop blur
- **Status Indicators**:
  - Healthy: #10b981 (green)
  - Warning: #f59e0b (amber)
  - Critical: #ef4444 (red)
  - Neutral: #3b82f6 (blue)

### Typography
- **System font stack**: -apple-system, BlinkMacSystemFont, Segoe UI, Roboto
- **Main heading**: 2.5rem (40px)
- **Metric values**: 3rem (48px)
- **Card titles**: 0.875rem uppercase

### Card Components

#### Card 1: Cluster Health
**Status**: Healthy (green indicator)
**Placeholder Data**:
- Nodes: 12/12 Ready
- Pods: 247/250 Running
- Availability: 99.97%
- CPU Usage: 68%
- Memory Usage: 72%

**Real Data Sources** (future):
- AWS EKS API: Node and pod status
- NewRelic: Availability percentage
- CloudWatch: CPU and memory metrics

#### Card 2: Active Deployments
**Status**: Healthy (green indicator)
**Placeholder Data**:
- Total deployments (24h): 8
- Successful: 7
- Failed: 1
- In Progress: 0
- Success Rate: 87.5%
- Latest: api-gateway v2.4.1

**Real Data Sources** (future):
- GitHub API: /repos/{owner}/{repo}/deployments
- Filter by created_at >= 24h ago
- Calculate success rate from deployment statuses

#### Card 3: Incidents
**Status**: Warning (amber indicator)
**Placeholder Data**:
- Active incidents: 3
- Critical: 0
- High: 2
- Medium: 1
- Resolved (24h): 12
- MTTR: 14m

**Real Data Sources** (future):
- NewRelic Alerts API: /v2/alerts_incidents.json
- Slack API: Messages from #incidents channel
- Calculate MTTR from incident timestamps

#### Card 4: Application Performance
**Status**: Healthy (green indicator)
**Placeholder Data**:
- Response time P95: 142ms
- Apdex Score: 0.94
- Throughput: 2,847 req/min
- Fastest Region: US-East (98ms)
- Slowest Endpoint: /api/reports (1.2s)
- Latency Trend: ↓ 8% vs yesterday

**Real Data Sources** (future):
- NewRelic APM: Response time metrics
- NewRelic: Apdex score calculation
- CloudWatch: Request throughput
- NewRelic: Geographic distribution
- NewRelic: Endpoint performance breakdown

#### Card 5: Error Rate
**Status**: Healthy (green indicator)
**Placeholder Data**:
- Global error rate: 0.14%
- 5xx Errors: 24
- 4xx Errors: 203
- Error Spike Alert: None
- Top Failing Service: payment-gateway
- Trend: ↓ 12% vs last hour

**Real Data Sources** (future):
- NewRelic APM: Error rate metrics
- CloudWatch Logs: HTTP status code counts
- NewRelic: Error distribution by service
- Custom alerting logic: Spike detection
- Time-series comparison for trending

#### Card 6: Infrastructure Costs
**Status**: Warning (amber indicator)
**Placeholder Data**:
- Monthly spend (MTD): $18,420
- Compute: $12,340 (67%)
- Storage: $3,890 (21%)
- Network: $2,190 (12%)
- vs Last Month: ↑ 14%
- Budget Used: 82%

**Real Data Sources** (future):
- AWS Cost Explorer API: Resource costs
- CloudWatch: Usage metrics
- Custom calculation: Budget percentage
- Time-series comparison: Month-over-month
- AWS Budgets API: Budget utilization

#### Card 7: Database Health
**Status**: Healthy (green indicator)
**Placeholder Data**:
- Status: OPTIMAL
- Connections: 142/500 (28%)
- Avg Query Time: 8.3ms
- Replication Lag: 0.2s
- Storage Used: 67% (2.1TB/3.2TB)
- Slow Queries: 3 (last hour)

**Real Data Sources** (future):
- RDS CloudWatch Metrics: Connection count, CPU, storage
- RDS Performance Insights: Query performance
- Database monitoring agent: Replication lag
- Custom queries: Slow query log analysis
- CloudWatch Alarms: Connection pool saturation

#### Card 8: RabbitMQ
**Status**: Healthy (green indicator)
**Placeholder Data**:
- Message Rate: 2,847 msgs/sec
- Queue Depth: 1,234 messages
- Consumers: 18/18 active
- Unacked Messages: 47
- Memory Usage: 58% (2.9GB/5GB)
- Connections: 42/100

**Real Data Sources** (future):
- RabbitMQ Management API: /api/overview
- Queue-specific stats: /api/queues
- Consumer monitoring: /api/consumers
- Memory metrics: /api/nodes
- CloudWatch custom metrics for aggregation

#### Card 9: Expirations & Renewals
**Status**: Warning (amber indicator)
**Placeholder Data**:
- Items requiring attention: 7 (within 30 days)
- SSL Certificates: 3 expiring (14d, 22d, 28d)
- Service Plans: 2 renewals (NewRelic, Datadog)
- API Keys: 1 expiring (GitHub token)
- Domain Names: 1 renewal (api.company.com)
- Expired: 0

**Real Data Sources** (future):
- AWS Certificate Manager: Certificate expiration dates
- Custom tracking database: Service subscription dates
- GitHub API: Personal access token expiration
- Domain registrar API: Domain expiration dates
- Internal ticketing system: Renewal reminders

### Interactive Features (Planned)

#### Hover Effects
- Card lifts 4px on hover
- Border color brightens
- Drop shadow appears

#### Click Actions (Future)
- **Cluster Health** → L1: System Metrics view
- **Active Deployments** → L1: Deployment pipeline view
- **Incidents** → L2: Incident details and logs

#### Auto-Refresh (Future)
- Refresh interval: 60 seconds
- Display countdown timer
- Fetch data from backend API endpoint

### Status Indicator Logic

**Cluster Health**:
- Green: All nodes ready, <80% resource usage, >99.9% availability
- Amber: 1-2 nodes degraded, 80-90% resource usage, 99-99.9% availability
- Red: 3+ nodes down, >90% resource usage, <99% availability

**Active Deployments**:
- Green: All deployments successful OR success rate >90%
- Amber: Success rate 70-90%
- Red: Success rate <70% OR critical deployment failed

**Incidents**:
- Green: 0 active incidents
- Amber: 1-5 active incidents, no critical
- Red: 6+ active incidents OR any critical incident

**Application Performance**:
- Green: P95 <200ms, Apdex >0.90, no degraded endpoints
- Amber: P95 200-500ms, Apdex 0.70-0.90, 1-2 slow endpoints
- Red: P95 >500ms, Apdex <0.70, 3+ degraded endpoints

**Error Rate**:
- Green: <0.5% error rate, no error spikes
- Amber: 0.5-2% error rate OR minor error spike detected
- Red: >2% error rate OR critical error spike OR 5xx errors >100/min

**Infrastructure Costs**:
- Green: <70% budget utilization, spending trend stable or decreasing
- Amber: 70-90% budget utilization OR 10-20% increase vs last month
- Red: >90% budget utilization OR >20% increase vs last month

**Database Health**:
- Green: Connections <80%, query time <50ms, replication lag <1s, storage <80%
- Amber: Connections 80-90%, query time 50-200ms, replication lag 1-5s, storage 80-90%
- Red: Connections >90%, query time >200ms, replication lag >5s, storage >90%

**RabbitMQ**:
- Green: Queue depth <10k, all consumers active, unacked <1k, memory <70%
- Amber: Queue depth 10k-50k, 1-2 consumers down, unacked 1k-5k, memory 70-85%
- Red: Queue depth >50k, 3+ consumers down, unacked >5k, memory >85%

**Expirations & Renewals**:
- Green: 0 items expiring within 30 days, 0 expired items
- Amber: 1-10 items expiring within 30 days, 0 expired items
- Red: >10 items expiring within 30 days OR any expired items

### Responsive Breakpoints

```css
@media (max-width: 768px) {
  /* Single column layout */
  /* Reduced font sizes */
  /* Increased padding for touch targets */
}
```

## Usage

### View Mockup Locally
```bash
# Option 1: Direct file open
open src/frontend/l0-static.html

# Option 2: Simple HTTP server
cd src/frontend
python3 -m http.server 8000
# Visit http://localhost:8000/l0-static.html
```

### Integration with Backend (Phase 2)

Replace placeholder data with API calls:

```javascript
// Future implementation
async function updateL0Dashboard() {
  const response = await fetch('/api/cluster/summary');
  const data = await response.json();
  
  // Update cluster health card
  document.querySelector('.cluster-health .metric-value')
    .textContent = data.cluster.status;
    
  // Update status indicator color
  const indicator = document.querySelector('.cluster-health .status-indicator');
  indicator.className = `status-indicator status-${data.cluster.statusLevel}`;
  
  // ... update other cards
}

setInterval(updateL0Dashboard, 60000); // 60s refresh
```

## File Size

- HTML: ~9KB
- No external dependencies
- No JavaScript (static mockup)
- Inline CSS for portability

## Browser Compatibility

- Modern browsers (Chrome, Firefox, Safari, Edge)
- Requires CSS Grid support
- Requires backdrop-filter support (Safari 9+, Chrome 76+)

## Next Steps

1. **Phase 1 Remaining**:
   - Create backend server skeleton
   - Implement health check endpoint
   
2. **Phase 2**:
   - Convert to dynamic HTML with JavaScript
   - Fetch real data from backend API
   - Add auto-refresh functionality
   
3. **Phase 3**:
   - Migrate to React component
   - Add drill-down navigation
   - Implement state management

## Testing Checklist

- [ ] Displays correctly in Chrome, Firefox, Safari
- [ ] Responsive on mobile (320px width)
- [ ] All cards visible and readable
- [ ] Status indicators animate correctly
- [ ] Hover effects work on desktop
- [ ] No console errors
- [ ] Loads in <1 second

## Mockup vs Real Implementation

| Feature | Mockup | Real Implementation |
|---------|--------|---------------------|
| Data | Hardcoded placeholder | API fetch from backend |
| Refresh | Manual reload | Auto-refresh every 60s |
| Status | Static colors | Dynamic based on thresholds |
| Interaction | Hover only | Click to drill down |
| Navigation | None | Breadcrumb trail |
| Loading state | None | Skeleton loader |
| Error handling | None | Retry with backoff |
