# L0 Dashboard Mockup - Changelog

## Version 0.3.0 - 9-Card Complete Layout (2025-10-27)

### Added
- **Card 7: Database Health**
  - Connection pool status: 142/500 (28%)
  - Average query time: 8.3ms
  - Replication lag: 0.2s
  - Storage utilization: 67% (2.1TB/3.2TB)
  - Slow query monitoring: 3 last hour

- **Card 8: RabbitMQ**
  - Message throughput: 2,847 msg/s
  - Queue depth: 1,234 messages
  - Consumer status: 18/18 active
  - Unacked messages: 47
  - Memory usage: 58% (2.9GB/5GB)
  - Connection tracking: 42/100

- **Card 9: Expirations & Renewals**
  - Items requiring attention: 7 (30-day window)
  - SSL certificate tracking: 3 expiring
  - Service plan renewals: 2 (NewRelic, Datadog)
  - API key expirations: 1 (GitHub)
  - Domain renewals: 1
  - Zero expired items

### Changed
- Grid layout expanded from 6 to 9 cards (3×3)
- Documentation updated with complete layout reference
- Status indicator logic defined for all 9 cards
- Added drill-down paths for database, messaging, and compliance

### Layout Structure
```
Row 1 (Operations):  Cluster | Deployments | Incidents
Row 2 (Performance): App Perf | Error Rate  | Costs
Row 3 (Data Layer):  Database | RabbitMQ    | Expirations
```

### Status Distribution
- 6 cards: Green (Healthy) - 67%
- 3 cards: Yellow (Warning) - 33%
- 0 cards: Red (Critical) - 0%

### New Data Sources (Future Integration)
- AWS RDS CloudWatch: Database metrics
- RDS Performance Insights: Query analysis
- RabbitMQ Management API: Queue and consumer stats
- AWS Certificate Manager: SSL expiration tracking
- Custom tracking database: Service subscriptions

### File Changes
- `src/frontend/l0-static.html`: Updated with 3 new cards (~20KB)
- `src/frontend/L0_MOCKUP_DOCS.md`: Documentation expanded for cards 7-9
- `src/frontend/L0_9CARD_LAYOUT.md`: Complete layout reference document

### Critical Features Added
- Database performance visibility
- Message queue health monitoring
- Expiration management for continuity planning

---

## Version 0.2.0 - 6-Card Layout (2025-10-27)

### Added
- **Card 4: Application Performance**
  - Response time P95: 142ms
  - Apdex score: 0.94
  - Throughput: 2,847 req/min
  - Regional performance breakdown
  - Latency trending

- **Card 5: Error Rate**
  - Global error rate: 0.14%
  - 5xx vs 4xx breakdown
  - Error spike detection
  - Service-level distribution
  - Hourly trending

- **Card 6: Infrastructure Costs**
  - Monthly spend tracking: $18,420
  - Cost breakdown: Compute/Storage/Network
  - Month-over-month comparison
  - Budget utilization: 82%

### Changed
- Grid layout expanded from 3 to 6 cards
- Documentation updated with new card specifications
- Status indicator logic defined for all 6 cards
- Added drill-down paths for new cards

### Layout
```
Row 1 (Operations):  Cluster Health | Deployments | Incidents
Row 2 (Performance): App Perf       | Error Rate  | Costs
```

### Status Distribution
- 4 cards: Green (Healthy)
- 2 cards: Yellow (Warning - Incidents, Costs)
- 0 cards: Red (Critical)

### File Changes
- `src/frontend/l0-static.html`: Updated with 3 new cards
- `src/frontend/L0_MOCKUP_DOCS.md`: Documentation expanded
- `src/frontend/L0_LAYOUT_SUMMARY.md`: New layout reference

### Data Sources (Future Integration)
- NewRelic APM: Performance and error metrics
- AWS Cost Explorer: Infrastructure spending
- CloudWatch: Request throughput and logs

---

## Version 0.1.0 - Initial 3-Card Layout (2025-10-27)

### Added
- **Card 1: Cluster Health**
  - Node and pod status
  - Availability tracking
  - Resource utilization

- **Card 2: Active Deployments**
  - Deployment count (24h)
  - Success/failure rates
  - Latest deployment info

- **Card 3: Incidents**
  - Active incident count
  - Severity breakdown
  - MTTR tracking

### Features
- Responsive 3-column grid
- Animated status indicators
- Hover effects with elevation
- Dark theme with backdrop blur
- Mobile-responsive layout

### Technical
- Pure HTML/CSS (no JavaScript)
- Inline styles for portability
- ~9KB file size
- No external dependencies
