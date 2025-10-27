# API Response Schemas

JSON schemas documenting expected responses from external APIs. Used for validation and type generation.

## Directory Structure

```
/schemas
├── newrelic/
│   ├── applications.json
│   ├── metrics.json
│   └── incidents.json
├── aws/
│   ├── ecs-clusters.json
│   ├── ec2-instances.json
│   └── cloudwatch-metrics.json
├── github/
│   ├── deployments.json
│   ├── workflow-runs.json
│   └── commit-status.json
└── slack/
    ├── conversations-history.json
    └── search-messages.json
```

## Usage

### Schema Validation

Schemas are referenced during API response processing:

```javascript
const Ajv = require('ajv');
const ajv = new Ajv();

const schema = require('./schemas/newrelic/applications.json');
const validate = ajv.compile(schema);

const valid = validate(apiResponse);
if (!valid) {
  console.error(validate.errors);
}
```

### Documentation

Each schema file includes:
- Required fields
- Field types and formats
- Example values
- API endpoint that returns this schema

### Maintenance

Update schemas when:
- API versions change
- New fields are added to responses
- Field types are modified by vendor

Test schema updates against live API responses before committing.

## Schema Format

All schemas follow JSON Schema Draft 7 specification:
https://json-schema.org/draft-07/schema

Example structure:
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "NewRelic Application",
  "type": "object",
  "properties": {
    "id": { "type": "integer" },
    "name": { "type": "string" },
    "health_status": {
      "type": "string",
      "enum": ["green", "yellow", "red", "gray"]
    }
  },
  "required": ["id", "name", "health_status"]
}
```
