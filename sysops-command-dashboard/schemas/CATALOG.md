# Schema Catalog

Complete listing of all API response schemas used by SysOps Command Dashboard.

## Overview

7 JSON Schema files covering all external data sources:
- NewRelic APM
- AWS EKS & RDS
- GitHub Deployments
- Slack Notifications
- RabbitMQ Management
- Custom Expiration Tracking

---

## Schema Files

### 1. newrelic-applications.json
**Source**: NewRelic REST API v2  
**Endpoint**: `GET /v2/applications.json`  
**Purpose**: Application health status and performance summary

**Key Fields**:
- `id`: Application identifier
- `name`: Application name
- `health_status`: green/yellow/red/gray
- `application_summary`: Response time, throughput, error rate, Apdex
- `reporting`: Boolean indicating if app is currently reporting

**Used By**: Card 1 (Cluster Health), Card 4 (App Performance)

---

### 2. aws-eks-cluster.json
**Source**: AWS CLI  
**Command**: `aws eks describe-cluster --name <cluster>`  
**Purpose**: Kubernetes cluster configuration and status

**Key Fields**:
- `cluster.name`: Cluster identifier
- `cluster.status`: CREATING/ACTIVE/DELETING/FAILED/UPDATING
- `cluster.version`: Kubernetes version
- `cluster.endpoint`: API server URL
- `cluster.health.issues`: Array of health problems

**Used By**: Card 1 (Cluster Health)

---

### 3. github-deployments.json
**Source**: GitHub REST API  
**Endpoint**: `GET /repos/{owner}/{repo}/deployments`  
**Purpose**: Deployment history and status tracking

**Key Fields**:
- `id`: Deployment ID
- `sha`: Commit SHA (40 char hex)
- `ref`: Branch or tag reference
- `environment`: Target environment (production/staging)
- `creator`: User who triggered deployment
- `created_at`: Deployment timestamp

**Used By**: Card 2 (Active Deployments)

---

### 4. slack-message.json
**Source**: Slack Events API  
**Endpoint**: Webhook receiver or `GET /conversations.history`  
**Purpose**: Incident notifications from Slack channels

**Key Fields**:
- `type`: Message type (always "message")
- `channel`: Channel ID
- `user`: User ID who posted
- `text`: Message content
- `ts`: Timestamp (unique message ID)
- `blocks`: Block Kit formatted content
- `attachments`: Legacy attachment format

**Used By**: Card 3 (Incidents)

---

### 5. rabbitmq-overview.json
**Source**: RabbitMQ Management API  
**Endpoint**: `GET /api/overview`  
**Purpose**: Message broker health and throughput metrics

**Key Fields**:
- `message_stats`: Publish/deliver/ack rates
- `queue_totals`: Total messages, ready, unacknowledged
- `object_totals`: Consumers, queues, exchanges, connections
- `listeners`: Protocol listeners (AMQP, HTTP)

**Used By**: Card 8 (RabbitMQ)

**Authentication**: Basic auth with RabbitMQ management credentials

**Rate Limits**: Typically no strict limits, but avoid polling faster than 1s

---

### 6. rds-database-metrics.json
**Source**: AWS CloudWatch / RDS API  
**Endpoints**: 
- `aws rds describe-db-instances`
- `aws cloudwatch get-metric-statistics`

**Purpose**: Database performance, connectivity, and storage metrics

**Key Fields**:
- `DBInstanceIdentifier`: Database name
- `DBInstanceStatus`: available/backing-up/maintenance/etc
- `ConnectionMetrics`: Current connections, max connections
- `PerformanceMetrics`: CPU, memory, read/write latency
- `ReplicationMetrics`: Replica lag in seconds
- `QueryMetrics`: Average query time, slow query count

**Used By**: Card 7 (Database Health)

**Aggregation**: Combines data from RDS API and CloudWatch metrics

---

### 7. expirations-tracking.json
**Source**: Custom tracking system  
**Storage**: Internal database or AWS DynamoDB  
**Purpose**: Track certificates, subscriptions, API keys requiring renewal

**Key Fields**:
- `summary`: Total items, expiring soon count, expired count
- `items[]`: Array of trackable items
  - `type`: ssl_certificate/service_plan/api_key/domain/license
  - `name`: Human-readable identifier
  - `expiration_date`: ISO 8601 date
  - `days_until_expiration`: Calculated days remaining
  - `status`: valid/expiring_soon/expired/renewed
  - `severity`: critical/high/medium/low
  - `auto_renew`: Boolean flag
- `by_type`: Breakdown by item type
- `by_severity`: Breakdown by severity level

**Used By**: Card 9 (Expirations & Renewals)

**Data Sources**: 
- AWS Certificate Manager (SSL certificates)
- Custom subscription database
- GitHub API (token expiration)
- Domain registrar APIs

---

## Schema Validation

All schemas are validated using the script:

```bash
npm run validate:schemas
```

This ensures:
- Valid JSON Schema Draft 7 syntax
- No circular references
- Required fields are defined
- Enum values are consistent

## Integration Pattern

Each backend service follows this pattern:

```javascript
const Ajv = require('ajv');
const ajv = new Ajv({ allErrors: true });

// Load schema
const schema = require('../schemas/newrelic-applications.json');
const validate = ajv.compile(schema);

// Fetch data
const response = await axios.get(API_URL, { headers });

// Validate
if (!validate(response.data)) {
  logger.error('Schema validation failed', validate.errors);
  throw new ValidationError(validate.errors);
}

// Process validated data
return processApplicationData(response.data);
```

## Schema Maintenance

### When to Update

Update schemas when:
1. External API version changes
2. New fields added to API responses
3. Field types modified by vendor
4. Enum values added or deprecated

### Update Process

1. Copy production API response to test file
2. Update schema to match new structure
3. Run `npm run validate:schemas`
4. Update integration code if needed
5. Test against live API
6. Commit schema update with changelog entry

### Versioning

Schemas are versioned through git commits. Breaking changes should be:
1. Documented in commit message
2. Noted in CHANGELOG.md
3. Communicated to team before deployment

## Testing

Each schema should be tested against:
- ✓ Valid API response (happy path)
- ✓ Response with optional fields missing
- ✓ Response with additional fields (should pass)
- ✗ Response with wrong types (should fail)
- ✗ Response missing required fields (should fail)

Example test structure:

```javascript
describe('newrelic-applications.json', () => {
  it('validates correct response', () => {
    const valid = validate(validResponse);
    expect(valid).toBe(true);
  });
  
  it('rejects response missing required field', () => {
    const valid = validate(invalidResponse);
    expect(valid).toBe(false);
    expect(validate.errors).toContainEqual(
      expect.objectContaining({
        keyword: 'required',
        params: { missingProperty: 'health_status' }
      })
    );
  });
});
```

## API Documentation Links

- **NewRelic**: https://docs.newrelic.com/docs/apis/rest-api-v2/
- **AWS EKS**: https://docs.aws.amazon.com/eks/latest/APIReference/
- **AWS RDS**: https://docs.aws.amazon.com/AmazonRDS/latest/APIReference/
- **GitHub**: https://docs.github.com/en/rest
- **Slack**: https://api.slack.com/web
- **RabbitMQ**: https://www.rabbitmq.com/management.html#http-api

## Files Summary

Total: 7 schema files  
Total Size: ~26KB  
Format: JSON Schema Draft 7  
Validation: Automated via npm script
